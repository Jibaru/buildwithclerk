import { PALETTE, poly } from '../style'
import {
  accentOf,
  backdropTrees,
  box,
  cart,
  circle,
  foregroundBushes,
  fountain,
  paperLantern,
  person,
  polyShaded,
  stall,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 400
const HEIGHT = 170

/** Bunting: little triangles hung along a sagging line. */
function bunting(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const cx = (x1 + x2) / 2
  const cy = (y1 + y2) / 2 + 20
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo(cx, cy, x2, y2)
  ctx.stroke()
  const colors = [accentOf(spec), PALETTE.paper, PALETTE.windowHot, PALETTE.windowPink] as const
  const n = Math.floor((x2 - x1) / 16)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2
    polyShaded(
      ctx,
      [
        [bx - 5, by],
        [bx + 5, by],
        [bx, by + 10],
      ],
      colors[i % colors.length] ?? PALETTE.paper,
      {
        side: 'none',
        ink: 1,
      },
    )
  }
}

export const fair: Building = {
  key: 'fair',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 74)
    const accent = accentOf(spec)
    // poles with bunting and lanterns across the fairground
    for (const px of [-190, -60, 70, 190]) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(px - 1.5, -120, 3, 120)
      ctx.fill(circle(px, -122, 3))
    }
    bunting(ctx, spec, -190, -118, -60, -118)
    bunting(ctx, spec, -60, -118, 70, -118)
    bunting(ctx, spec, 70, -118, 190, -118)
    for (const [lx, i] of [
      [-150, 0],
      [-100, 1],
      [-10, 2],
      [30, 3],
      [110, 4],
      [150, 5],
    ] as const) {
      paperLantern(
        ctx,
        spec,
        lx,
        -104 + (i % 2) * 6,
        i % 3 === 1 ? PALETTE.windowPink : PALETTE.windowWarm,
        i,
      )
    }
    // ticket booth on the far left
    box(ctx, -186, -70, 44, 70, PALETTE.wallLight, { side: 'right', from: 0.6 })
    polyShaded(
      ctx,
      [
        [-192, -70],
        [-164, -90],
        [-136, -70],
      ],
      accent,
      { side: 'right' },
    )
    windowAt(ctx, spec, -178, -58, 28, 22, PALETTE.windowWarm, true, 1)
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-180, -34, 32, 3)
    // two stalls, a fountain and the keeper's cart
    stall(ctx, spec, -100, 0, 80, PALETTE.windowHot, 58)
    stall(ctx, spec, 140, 0, 84, accent, 58)
    // prizes on the right stall: a row of plush shapes
    for (let i = 0; i < 4; i++) {
      const px = 112 + i * 18
      ctx.fillStyle =
        [PALETTE.purpleLight, PALETTE.windowPink, PALETTE.windowWarm, PALETTE.windowCool][i] ?? PALETTE.paper
      ctx.fill(circle(px, -30, 5))
      ctx.fill(circle(px - 3, -35, 2))
      ctx.fill(circle(px + 3, -35, 2))
      ctx.strokeStyle = PALETTE.ink
      ctx.lineWidth = 1
      ctx.stroke(circle(px, -30, 5))
    }
    // balloons on the left stall
    for (let i = 0; i < 3; i++) {
      const bx = -126 + i * 10
      const by = -78 - i * 6 + Math.sin(spec.time * 1.5 + i) * 2
      ctx.strokeStyle = PALETTE.ink
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(bx, by + 7)
      ctx.lineTo(bx - 2, -40)
      ctx.stroke()
      const b = circle(bx, by, 6)
      ctx.fillStyle = [accent, PALETTE.windowHot, PALETTE.windowPink][i] ?? accent
      ctx.fill(b)
      ctx.stroke(b)
    }
    fountain(ctx, spec, 10, 0, 64)
    cart(ctx, spec, 66, 0, 40, true)
    person(ctx, spec, 96, 0, 28, PALETTE.ink, { hat: true })
    person(ctx, spec, -60, 0, 24)
    // signpost in the accent colour
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-32, -66, 3, 66)
    polyShaded(
      ctx,
      [
        [-32, -66],
        [-2, -66],
        [4, -59],
        [-2, -52],
        [-32, -52],
      ],
      accent,
      { side: 'right', from: 0.7, ink: 1.5 },
    )
    polyShaded(
      ctx,
      [
        [-29, -48],
        [-59, -48],
        [-65, -41],
        [-59, -34],
        [-29, -34],
      ],
      PALETTE.windowHot,
      {
        side: 'right',
        from: 0.7,
        ink: 1.5,
      },
    )
    ctx.fillStyle = PALETTE.ink
    ctx.fill(
      poly([
        [-32, -66],
        [-29, -66],
        [-29, -34],
        [-32, -34],
      ]),
    )
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
