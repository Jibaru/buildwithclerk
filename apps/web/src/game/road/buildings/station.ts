import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  bench,
  box,
  circle,
  foregroundBushes,
  glassWall,
  lampPost,
  polyShaded,
  shadePath,
  slab,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 500
const HEIGHT = 200

function wheels(ctx: CanvasRenderingContext2D, xs: number[], groundY: number, r: number): void {
  for (const wx of xs) {
    ctx.fillStyle = PALETTE.ink
    ctx.fill(circle(wx, groundY - r, r))
    ctx.fillStyle = PALETTE.concrete
    ctx.fill(circle(wx, groundY - r, r * 0.45))
  }
}

/** A diesel locomotive facing left. */
function locomotive(ctx: CanvasRenderingContext2D, spec: BuildingSpec, x: number, groundY: number): void {
  const accent = accentOf(spec)
  const len = 120
  const l = x - len / 2
  const r = x + len / 2
  const floor = groundY - 14
  wheels(ctx, [l + 16, l + 34, r - 34, r - 16], groundY, 7)
  box(ctx, l + 2, floor - 6, len - 4, 6, PALETTE.wallDark, { side: 'none' })
  // body with a sloped nose
  const body = [
    [l + 8, floor - 6],
    [l + 18, floor - 40],
    [l + 34, floor - 46],
    [r - 2, floor - 46],
    [r - 2, floor - 6],
  ] as const
  polyShaded(ctx, body, accent, { side: 'right', from: 0.6 })
  ctx.fillStyle = PALETTE.paper
  ctx.fillRect(l + 20, floor - 26, len - 24, 6)
  ink(ctx, rect(l + 20, floor - 26, len - 24, 6), 1.2)
  // cab windows and side windows
  windowAt(ctx, spec, l + 22, floor - 42, 14, 12, PALETTE.windowCool, true, 50)
  for (let i = 0; i < 4; i++)
    windowAt(ctx, spec, l + 48 + i * 16, floor - 42, 10, 10, PALETTE.windowWarm, i !== 2, 51 + i)
  // roof fans and horn
  box(ctx, l + 30, floor - 52, len - 40, 6, PALETTE.wallDark, { side: 'none', ink: 1.5 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(l + 40, floor - 56, 6, 4)
  // headlight
  if (spec.lit) {
    const g = ctx.createRadialGradient(l + 12, floor - 20, 0, l + 12, floor - 20, 40)
    g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.5))
    g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
    ctx.fillStyle = g
    ctx.fillRect(l - 30, floor - 60, 80, 80)
  }
  ctx.fillStyle = spec.lit ? PALETTE.windowWarm : PALETTE.glass
  ctx.fill(circle(l + 13, floor - 20, 4))
  ink(ctx, circle(l + 13, floor - 20, 4), 1.2)
  // buffer and coupling
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(l, floor - 4, 8, 4)
}

function wagon(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  color: string,
  i: number,
) {
  const len = 96
  const l = x - len / 2
  const floor = groundY - 14
  wheels(ctx, [l + 16, l + 32, l + len - 32, l + len - 16], groundY, 7)
  box(ctx, l + 2, floor - 6, len - 4, 6, PALETTE.wallDark, { side: 'none' })
  box(ctx, l + 4, floor - 44, len - 8, 38, color, { side: 'right', from: 0.6 })
  for (let k = 0; k < 4; k++)
    windowAt(ctx, spec, l + 12 + k * 21, floor - 38, 12, 12, PALETTE.windowWarm, k !== i, 60 + k + i * 4)
  box(ctx, l + 2, floor - 50, len - 4, 6, PALETTE.wallDark, { side: 'none', ink: 1.5 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(l - 6, floor - 4, 6, 3)
}

export const station: Building = {
  key: 'station',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 66)
    const accent = accentOf(spec)
    // station building on the left with a pitched roof and a clock gable
    box(ctx, -240, -96, 150, 84, PALETTE.wallLight, { side: 'right', from: 0.65 })
    windowAt(ctx, spec, -224, -78, 22, 26, PALETTE.windowWarm, true, 1)
    windowAt(ctx, spec, -140, -78, 22, 26, PALETTE.windowWarm, true, 2)
    glassWall(ctx, spec, -196, -82, 44, 44, { rows: 1, cols: 2, warm: 1, pink: 0, furniture: false })
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-175, -82, 2, 44)
    polyShaded(
      ctx,
      [
        [-252, -96],
        [-165, -150],
        [-78, -96],
      ],
      PALETTE.wallDark,
      { side: 'right' },
    )
    // clock
    const clock = circle(-165, -116, 13)
    shadePath(
      ctx,
      clock,
      PALETTE.paper,
      { x: -178, y: -129, w: 26, h: 26 },
      { side: 'right', from: 0.7, alpha: 0.3 },
    )
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-165, -116)
    ctx.lineTo(-165, -125)
    ctx.moveTo(-165, -116)
    ctx.lineTo(-158, -113)
    ctx.stroke()
    // long platform canopy on posts
    slab(ctx, -256, -104, 320, 8, PALETTE.concrete)
    polyShaded(
      ctx,
      [
        [-60, -104],
        [-60, -112],
        [70, -112],
        [70, -104],
      ],
      PALETTE.concrete,
      { side: 'bottom' },
    )
    for (const px of [-60, 0, 60]) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(px - 2, -104, 4, 92)
    }
    // hanging platform lamps
    for (const lx of [-30, 30]) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(lx - 0.8, -104, 1.6, 10)
      ctx.fillStyle = spec.lit ? PALETTE.windowWarm : PALETTE.glass
      ctx.fillRect(lx - 7, -94, 14, 4)
      ink(ctx, rect(lx - 7, -94, 14, 4), 1.2)
      if (spec.lit) {
        ctx.fillStyle = withAlpha(PALETTE.windowWarm, 0.12)
        ctx.fill(
          poly([
            [lx - 7, -90],
            [lx + 7, -90],
            [lx + 26, -12],
            [lx - 26, -12],
          ]),
        )
      }
    }
    // platform edge with the accent safety line
    box(ctx, -256, -12, 330, 12, PALETTE.stone, { side: 'right', from: 0.8 })
    ctx.fillStyle = accent
    ctx.fillRect(-256, -12, 330, 3)
    bench(ctx, -110, -12, 30)
    bench(ctx, 30, -12, 30)
    // signpost and name board
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-20, -70, 3, 58)
    box(ctx, -42, -78, 48, 12, accent, { side: 'right', from: 0.7, alpha: 0.4, ink: 1.5 })
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-36, -74, 30, 4)
    // rails and the train on the right
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-256, -2, 512, 2)
    ctx.fillStyle = PALETTE.concrete
    for (let x = -250; x < 256; x += 12) ctx.fillRect(x, -4, 6, 2)
    locomotive(ctx, spec, 50, 0)
    wagon(ctx, spec, 150, 0, PALETTE.windowHot, 0)
    wagon(ctx, spec, 250, 0, PALETTE.wallLight, 1)
    lampPost(ctx, spec, -262, 0, 56)
    foregroundBushes(ctx, spec, WIDTH - 40)
  },
}
