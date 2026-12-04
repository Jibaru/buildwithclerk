import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  box,
  dish,
  foregroundBushes,
  glassWall,
  hatchRect,
  shadePath,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 420
const HEIGHT = 220

/** A lattice mast with a beacon on top and one halfway up. */
function mast(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  h: number,
): void {
  const w = 16
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - w / 2, groundY)
  ctx.lineTo(x - 2, groundY - h)
  ctx.moveTo(x + w / 2, groundY)
  ctx.lineTo(x + 2, groundY - h)
  ctx.stroke()
  ctx.lineWidth = 1.2
  ctx.beginPath()
  const segs = Math.floor(h / 14)
  for (let i = 0; i < segs; i++) {
    const t = i / segs
    const t2 = (i + 1) / segs
    const hw = (w / 2) * (1 - t) + 2 * t
    const hw2 = (w / 2) * (1 - t2) + 2 * t2
    const y = groundY - t * h
    const y2 = groundY - t2 * h
    ctx.moveTo(x - hw, y)
    ctx.lineTo(x + hw2, y2)
    ctx.moveTo(x + hw, y)
    ctx.lineTo(x - hw2, y2)
  }
  ctx.stroke()
  beacon(ctx, spec, x, groundY - h - 4, 0)
  beacon(ctx, spec, x, groundY - h * 0.55, 2.1, 2)
}

export const antenna: Building = {
  key: 'antenna',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 62)
    mast(ctx, spec, -185, 0, 190)
    // quonset hangar: a half-cylinder with ribbed roof
    const x0 = -150
    const x1 = 70
    const r = (x1 - x0) / 2
    const cx = (x0 + x1) / 2
    const body = new Path2D()
    body.moveTo(x0, 0)
    body.lineTo(x0, -30)
    body.arc(cx, -30, r, Math.PI, 0)
    body.lineTo(x1, 0)
    body.closePath()
    shadePath(
      ctx,
      body,
      PALETTE.wall,
      { x: x0, y: -30 - r, w: r * 2, h: 30 + r },
      { side: 'right', from: 0.6 },
    )
    // ribs
    ctx.save()
    ctx.clip(body)
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.6)
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let i = 1; i < 6; i++) {
      const rr = r * (i / 6)
      ctx.moveTo(cx - rr, 0)
      ctx.lineTo(cx - rr, -30)
      ctx.arc(cx, -30, rr, Math.PI, 0)
      ctx.lineTo(cx + rr, 0)
    }
    ctx.stroke()
    hatchRect(ctx, cx + r * 0.45, -30 - r, r, r + 30, 0.25, 8)
    ctx.restore()
    ink(ctx, body, 2)
    // big door, slightly open with warm light spilling
    const doorW = 70
    const doorH = 60
    box(ctx, cx - doorW / 2, -doorH, doorW, doorH, PALETTE.wallDark, { side: 'none' })
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    ctx.beginPath()
    for (let i = 1; i < 5; i++) {
      ctx.moveTo(cx - doorW / 2, -doorH + (i * doorH) / 5)
      ctx.lineTo(cx + doorW / 2, -doorH + (i * doorH) / 5)
    }
    ctx.stroke()
    ink(ctx, rect(cx - doorW / 2, -doorH, doorW, doorH), 2)
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fillRect(cx - doorW / 2 + 2, -doorH + 2, 10, doorH - 2)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowHot, 0.18)
      ctx.fill(
        poly([
          [cx - doorW / 2 + 2, 0],
          [cx - doorW / 2 + 12, 0],
          [cx - doorW / 2 + 40, 0],
          [cx - doorW / 2 + 2, -doorH],
        ]),
      )
    }
    // control room window and a dish on the roof
    glassWall(ctx, spec, x0 + 14, -58, 46, 24, { rows: 1, cols: 3, warm: 1, pink: 0 })
    windowAt(ctx, spec, x1 - 44, -50, 14, 12, PALETTE.windowCool, true, 3)
    dish(ctx, cx + 40, -30 - r - 4, 22, PALETTE.concreteLight, -0.5)
    // the big dishes on pedestals to the right
    for (const [dx, dr, phase] of [
      [128, 48, 0.8],
      [190, 34, 2.4],
    ] as const) {
      box(ctx, dx - 10, -40, 20, 40, PALETTE.concrete, { side: 'right', from: 0.6 })
      box(ctx, dx - 18, -6, 36, 6, PALETTE.stone, { side: 'right', from: 0.6, ink: 1.5 })
      dish(ctx, dx, -40 - dr * 0.9, dr, PALETTE.concreteLight, -0.55)
      beacon(
        ctx,
        spec,
        dx + Math.sin(-0.55) * dr * 0.9,
        -40 - dr * 0.9 - Math.cos(-0.55) * dr * 0.9 - 4,
        phase,
        2,
      )
    }
    // accent stripe along the hangar base
    ctx.fillStyle = accentOf(spec)
    ctx.fillRect(x0 + 4, -12, cx - doorW / 2 - x0 - 8, 5)
    ctx.fillRect(cx + doorW / 2 + 4, -12, x1 - cx - doorW / 2 - 8, 5)
    ink(ctx, rect(x0 + 4, -12, cx - doorW / 2 - x0 - 8, 5), 1.2)
    ink(ctx, rect(cx + doorW / 2 + 4, -12, x1 - cx - doorW / 2 - 8, 5), 1.2)
    foregroundBushes(ctx, spec, WIDTH - 40)
  },
}
