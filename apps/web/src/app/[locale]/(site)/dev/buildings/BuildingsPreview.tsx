'use client'

import { useEffect, useRef, useState } from 'react'
import { BUILDINGS, type Building, type BuildingSpec } from '@/game/road/buildings'
import { hashString, ink, PALETTE, rng, withAlpha } from '@/game/road/style'

const PANEL_W = 660
const PANEL_H = 500
const GROUND = 60

type Panel = { key: string; building: Building; lit: boolean }

/** Night sky, stars and the ground line, then the building at the panel's centre. */
function drawPanel(ctx: CanvasRenderingContext2D, panel: Panel, time: number, scale: number): void {
  const w = PANEL_W * scale
  const h = PANEL_H * scale
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, PALETTE.skyTop)
  sky.addColorStop(0.75, PALETTE.skyHorizon)
  sky.addColorStop(1, PALETTE.skyGlow)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const r = rng(hashString(panel.key))
  ctx.fillStyle = PALETTE.star
  for (let i = 0; i < 40; i++) {
    const sx = r() * w
    const sy = r() * h * 0.6
    const sr = 0.6 + r() * 1.2
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 0.8 + i)
    ctx.fillRect(sx, sy, sr, sr)
  }
  ctx.globalAlpha = 1
  const groundY = h - GROUND * scale
  ctx.fillStyle = PALETTE.ground
  ctx.fillRect(0, groundY, w, h - groundY)
  ctx.fillStyle = PALETTE.groundLight
  ctx.fillRect(0, groundY, w, 6 * scale)
  ctx.fillStyle = withAlpha(PALETTE.ink, 0.6)
  ctx.fillRect(0, groundY + 24 * scale, w, h)
  ctx.save()
  ctx.translate(w / 2, groundY)
  ctx.scale(scale, scale)
  const spec: BuildingSpec = {
    seed: hashString(panel.key) % 10_000,
    lit: panel.lit,
    accent: PALETTE.purple,
    time,
  }
  panel.building.draw(ctx, spec)
  // the ground line itself, drawn over the building's feet like the road edge will
  const line = new Path2D()
  line.moveTo(-w / 2 / scale, 0)
  line.lineTo(w / 2 / scale, 0)
  ink(ctx, line, 2)
  // footprint markers
  ctx.fillStyle = withAlpha(PALETTE.purpleLight, 0.8)
  ctx.fillRect(-panel.building.width / 2, 8, 2, 10)
  ctx.fillRect(panel.building.width / 2 - 2, 8, 2, 10)
  ctx.fillRect(-1, 8, 2, 14)
  panel.building.drawFront?.(ctx, spec)
  ctx.restore()
}

function BuildingCanvas({
  building,
  scale,
  onTiming,
}: {
  building: Building
  scale: number
  onTiming: (ms: number) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    const w = PANEL_W * 2 * scale
    const h = PANEL_H * scale
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    let frame = 0
    let raf = 0
    const start = performance.now()
    const samples: number[] = []
    const tick = () => {
      const time = (performance.now() - start) / 1000
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const t0 = performance.now()
      drawPanel(ctx, { key: building.key, building, lit: true }, time, scale)
      samples.push(performance.now() - t0)
      ctx.setTransform(dpr, 0, 0, dpr, PANEL_W * scale * dpr, 0)
      drawPanel(ctx, { key: building.key, building, lit: false }, time, scale)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(PANEL_W * scale - 1, 0, 2, h)
      frame++
      if (frame % 30 === 0 && samples.length > 0) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length
        samples.length = 0
        onTiming(avg)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [building, scale, onTiming])
  return (
    <canvas
      ref={ref}
      style={{ width: PANEL_W * 2 * scale, height: PANEL_H * scale }}
      className="block rounded-md"
      aria-label={`${building.key} lit and unlit`}
    />
  )
}

function Card({ building, scale }: { building: Building; scale: number }) {
  const [ms, setMs] = useState<number | null>(null)
  return (
    <figure className="m-0 inline-block align-top">
      <BuildingCanvas building={building} scale={scale} onTiming={setMs} />
      <figcaption className="mt-1 font-mono text-[12px] text-zinc-400">
        <span className="font-semibold text-zinc-100">{building.key}</span> {building.width}×{building.height}
        {ms !== null ? ` · ${ms.toFixed(2)} ms` : ''}
      </figcaption>
    </figure>
  )
}

/** Renders every archetype twice (lit, unlit) on its own canvas. `?only=a,b` and `?scale=0.8` narrow the view. */
export function BuildingsPreview() {
  const [only, setOnly] = useState<string[] | null>(null)
  const [scale, setScale] = useState(0.5)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const o = params.get('only')
    if (o) setOnly(o.split(',').filter(Boolean))
    const s = Number(params.get('scale'))
    if (s > 0) setScale(s)
  }, [])
  const keys = Object.keys(BUILDINGS).filter((k) => !only || only.includes(k))
  return (
    <div className="min-h-screen bg-[#05061a] p-4 text-zinc-100">
      <p className="mb-3 font-mono text-xs text-zinc-500">
        {keys.length} archetypes · scale {scale} · lit | unlit · add ?only=hq,castle or ?scale=1 to zoom in
      </p>
      <div className="flex flex-wrap gap-3">
        {keys.map((key) => {
          const building = BUILDINGS[key]
          return building ? <Card key={key} building={building} scale={scale} /> : null
        })}
      </div>
    </div>
  )
}
