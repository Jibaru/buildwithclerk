import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  box,
  chimney,
  container,
  crate,
  foregroundBushes,
  glassWall,
  polyShaded,
  tank,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 460
const HEIGHT = 240

/** A tilted solar panel with its grid. */
function solarPanel(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  y: number,
  w: number,
): void {
  const pts = [
    [x, y],
    [x + w, y - w * 0.3],
    [x + w, y - w * 0.3 + 5],
    [x, y + 5],
  ] as const
  polyShaded(ctx, pts, spec.lit ? '#1f3f7a' : PALETTE.glass, { side: 'none', ink: 1.5 })
  ctx.strokeStyle = withAlpha(PALETTE.concreteLight, 0.7)
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 1; i < 4; i++) {
    const t = i / 4
    ctx.moveTo(x + w * t, y - w * 0.3 * t)
    ctx.lineTo(x + w * t, y - w * 0.3 * t + 5)
  }
  ctx.stroke()
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x + w - 3, y - w * 0.3 + 5, 3, w * 0.3)
}

export const workshop: Building = {
  key: 'workshop',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 66)
    const accent = accentOf(spec)
    // water tower on the right
    const tx = 170
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(tx - 24, 0)
    ctx.lineTo(tx - 16, -150)
    ctx.moveTo(tx + 24, 0)
    ctx.lineTo(tx + 16, -150)
    ctx.moveTo(tx - 21, -50)
    ctx.lineTo(tx + 21, -50)
    ctx.moveTo(tx - 18, -100)
    ctx.lineTo(tx + 18, -100)
    ctx.moveTo(tx - 21, -50)
    ctx.lineTo(tx + 18, -100)
    ctx.moveTo(tx + 21, -50)
    ctx.lineTo(tx - 18, -100)
    ctx.stroke()
    tank(ctx, tx, -148, 56, 62, PALETTE.woodLight)
    polyShaded(
      ctx,
      [
        [tx - 32, -196],
        [tx, -222],
        [tx + 32, -196],
      ],
      PALETTE.wallDark,
      { side: 'right' },
    )
    // main shed with a sawtooth roof
    box(ctx, -160, -110, 280, 110, PALETTE.wall, { side: 'right', from: 0.65 })
    for (const sx of [-160, -20]) {
      polyShaded(
        ctx,
        [
          [sx, -110],
          [sx, -150],
          [sx + 140, -110],
        ],
        PALETTE.wallDark,
        { side: 'right', from: 0.4 },
      )
      // the glazed north face of each sawtooth
      glassWall(ctx, spec, sx + 4, -146, 10, 36, { rows: 3, cols: 1, warm: 0.7, pink: 0, furniture: false })
    }
    // corrugated stripes
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.3)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = -152; x < 120; x += 8) {
      ctx.moveTo(x, -104)
      ctx.lineTo(x, -4)
    }
    ctx.stroke()
    // big sliding door and windows
    box(ctx, -60, -76, 80, 76, PALETTE.wallDark, { side: 'none' })
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fillRect(-60, -76, 22, 76)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowHot, 0.2)
      ctx.fill(
        poly([
          [-60, 0],
          [-38, 0],
          [-10, 0],
          [-60, -76],
        ]),
      )
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(-56, -40, 14, 3)
      ctx.fillRect(-52, -37, 3, 37)
    }
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    ctx.strokeRect(-36, -74, 54, 72)
    ink(ctx, rect(-60, -76, 80, 76), 2)
    windowAt(ctx, spec, -140, -90, 60, 20, PALETTE.windowWarm, true, 1)
    windowAt(ctx, spec, 50, -90, 60, 20, PALETTE.windowWarm, true, 2)
    windowAt(ctx, spec, 60, -50, 40, 24, PALETTE.windowCool, true, 3)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    ctx.beginPath()
    for (const wx of [-140, 50]) {
      for (let i = 1; i < 4; i++) {
        ctx.moveTo(wx + i * 15, -90)
        ctx.lineTo(wx + i * 15, -70)
      }
    }
    ctx.stroke()
    // accent sign and chimney
    box(ctx, -150, -30, 70, 18, accent, { side: 'right', from: 0.7, alpha: 0.4 })
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-142, -24, 44, 5)
    chimney(ctx, spec, 100, -110, 16, 80)
    // solar panels on the flat part of the roof
    solarPanel(ctx, spec, 20, -116, 30)
    solarPanel(ctx, spec, 56, -116, 30)
    // containers stacked on the left, crates by the door
    container(ctx, -236, 0, 76, 30, accent)
    container(ctx, -228, -30, 60, 28, PALETTE.windowHot)
    crate(ctx, 10, 0, 14)
    crate(ctx, 24, 0, 12)
    crate(ctx, 16, -14, 12)
    // pallet and barrel on the right
    box(ctx, 120, -8, 30, 8, PALETTE.wood, { side: 'right', from: 0.6, ink: 1.5 })
    tank(ctx, 215, 0, 18, 26, PALETTE.wallLight)
    foregroundBushes(ctx, spec, WIDTH - 40)
  },
}
