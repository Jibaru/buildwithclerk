import { glowWindow, halftone, ink, PALETTE, rect, rng, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  billboard,
  box,
  flag,
  flicker,
  foregroundBushes,
  fountain,
  glassWall,
  lampPost,
  slab,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 520
const HEIGHT = 420

/** The curved casino-hotel tower above the podium: windows follow a cylinder. */
function tower(ctx: CanvasRenderingContext2D, spec: BuildingSpec): void {
  const xl = -70
  const xr = 150
  const yb = -150
  const yt = -392
  const body = new Path2D()
  body.moveTo(xl, yb)
  body.lineTo(xl, yt)
  body.quadraticCurveTo((xl + xr) / 2, yt - 22, xr, yt)
  body.lineTo(xr, yb)
  body.closePath()
  ctx.fillStyle = PALETTE.wall
  ctx.fill(body)
  ctx.save()
  ctx.clip(body)
  // cylinder shading: dots thicken towards the right edge
  ctx.globalAlpha = 0.45
  ctx.fillStyle = ctxHalftone(ctx, 6, 0.26)
  ctx.fillRect(xl + (xr - xl) * 0.55, yt - 30, (xr - xl) * 0.45, yb - yt + 40)
  ctx.globalAlpha = 0.6
  ctx.fillStyle = ctxHalftone(ctx, 5, 0.36)
  ctx.fillRect(xl + (xr - xl) * 0.8, yt - 30, (xr - xl) * 0.2, yb - yt + 40)
  ctx.globalAlpha = 1
  // floors of windows on a cylinder: x = cx + R sin(theta), width ~ cos(theta)
  const cx = (xl + xr) / 2
  const radius = (xr - xl) / 2 - 10
  const cols = 9
  const floors = 11
  const r = rng(spec.seed + 4242)
  let i = 0
  for (let f = 0; f < floors; f++) {
    const wy = yb - 22 - f * 21
    for (let c = 0; c < cols; c++) {
      const theta = -1.25 + (c / (cols - 1)) * 2.5
      const wx = cx + Math.sin(theta) * radius
      const ww = Math.max(5, Math.cos(theta) * 16)
      const roll = r()
      let color: string = r() < 0.3 ? PALETTE.windowHot : PALETTE.windowWarm
      let on = true
      if (roll < 0.07) color = PALETTE.windowPink
      else if (roll < 0.22) on = false
      // the curved top: upper floors lift towards the middle
      const lift = f === floors - 1 ? -Math.cos(theta) * 8 : 0
      glowWindow(ctx, wx - ww / 2, wy + lift, ww, 12, color, spec.lit && on ? flicker(spec.time, i) : 0)
      i++
    }
  }
  ctx.restore()
  ink(ctx, body, 2)
  // accent fin on the left edge, lit like a neon strip
  const fin = rect(xl - 10, yt + 10, 10, yb - yt - 10)
  const accent = accentOf(spec)
  if (spec.lit) {
    const g = ctx.createRadialGradient(xl - 5, (yt + yb) / 2, 0, xl - 5, (yt + yb) / 2, 90)
    g.addColorStop(0, withAlpha(accent, 0.3))
    g.addColorStop(1, withAlpha(accent, 0))
    ctx.fillStyle = g
    ctx.fillRect(xl - 95, yt - 20, 180, yb - yt + 40)
  }
  ctx.fillStyle = accent
  ctx.fill(fin)
  ink(ctx, fin, 2)
  // crown: a thin slab following the curve, a plant room and a beacon
  const crown = new Path2D()
  crown.moveTo(xl - 8, yt + 2)
  crown.quadraticCurveTo(cx, yt - 24, xr + 8, yt + 2)
  crown.lineTo(xr + 8, yt - 6)
  crown.quadraticCurveTo(cx, yt - 32, xl - 8, yt - 6)
  crown.closePath()
  ctx.fillStyle = PALETTE.concrete
  ctx.fill(crown)
  ink(ctx, crown, 2)
  box(ctx, cx - 18, yt - 36, 36, 18, PALETTE.wallLight, { side: 'right', from: 0.6 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(cx - 1.5, yt - 62, 3, 26)
  beacon(ctx, spec, cx, yt - 64, 0, 3)
}

function ctxHalftone(ctx: CanvasRenderingContext2D, spacing: number, size: number): CanvasPattern {
  return halftone(ctx, PALETTE.ink, spacing, size)
}

export const hq: Building = {
  key: 'hq',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 80)
    const accent = accentOf(spec)

    // podium: a wide glass ground floor under a cantilevered slab
    tower(ctx, spec)
    box(ctx, -230, -80, 460, 80, PALETTE.wallDark, { side: 'right', from: 0.7 })
    glassWall(ctx, spec, -222, -72, 444, 66, { rows: 2, cols: 20, warm: 0.95, pink: 0.1, seed: 1 })
    slab(ctx, -250, -92, 500, 12)
    // second level: a smaller glass box set back to the left
    box(ctx, -180, -150, 260, 58, PALETTE.wall, { side: 'right', from: 0.7 })
    glassWall(ctx, spec, -172, -144, 244, 46, { rows: 2, cols: 11, warm: 0.9, seed: 2 })
    slab(ctx, -200, -162, 300, 12)
    // sign on the podium roof, to the right of the tower
    billboard(ctx, spec, 160, -140, 80, 36, { legs: 10 })
    // flags along the left of the second-level roof
    for (let i = 0; i < 3; i++) flag(ctx, spec, -170 + i * 26, -162, 10, accent, { poleH: 34 })
    // entrance canopy with columns
    slab(ctx, -70, -46, 150, 8, PALETTE.concreteLight)
    for (const px of [-60, 70]) {
      ctx.fillStyle = PALETTE.concrete
      ctx.fillRect(px - 3, -38, 6, 38)
      ctx.strokeStyle = PALETTE.ink
      ctx.lineWidth = 1.5
      ctx.strokeRect(px - 3, -38, 6, 38)
    }
    // doors under the canopy
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fillRect(-16, -34, 32, 34)
    ink(ctx, rect(-16, -34, 32, 34), 2)
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-1, -34, 2, 34)

    // fountain and lamps on the forecourt
    fountain(ctx, spec, -150, 0, 90)
    lampPost(ctx, spec, -238, 0, 56, { double: true })
    lampPost(ctx, spec, 238, 0, 56, { double: true })
    foregroundBushes(ctx, spec, WIDTH - 60)
  },
}
