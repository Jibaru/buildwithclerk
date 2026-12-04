'use client'

import { useEffect, useRef } from 'react'
import { buildingFor } from '@/game/road/buildings'
import { PLACE_ARCHETYPE } from '@/game/road/places'
import { hashString, PALETTE } from '@/game/road/style'

/** The illustrated building of a project, drawn once into a small canvas (planned projects). */
export function BuildingThumb({ slug, lit }: { slug: string; lit: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = 320
    const h = 200
    canvas.width = w * dpr
    canvas.height = h * dpr
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const b = buildingFor(PLACE_ARCHETYPE[slug] ?? 'office')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, PALETTE.skyTop)
    g.addColorStop(1, PALETTE.skyGlow)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = PALETTE.ground
    ctx.fillRect(0, h - 24, w, 24)
    const scale = Math.min((w - 40) / (b.width + 120), (h - 44) / (b.height + 20))
    ctx.translate(w / 2, h - 24)
    ctx.scale(scale, scale)
    b.draw(ctx, { seed: hashString(slug), lit, accent: PALETTE.purple, time: 1.5 })
  }, [slug, lit])
  return <canvas ref={ref} className="size-full" aria-hidden />
}
