import { ink, PALETTE, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  box,
  car,
  circle,
  cone,
  flag,
  foregroundBushes,
  glassWall,
  slab,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 480
const HEIGHT = 170

/** An open garage bay with a lit interior and a tool wall. */
function garage(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  w: number,
  h: number,
  i: number,
) {
  const interior = rect(x - w / 2, -h, w, h)
  ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
  ctx.fill(interior)
  if (spec.lit) {
    ctx.fillStyle = withAlpha(PALETTE.windowWarm, 0.3)
    ctx.fillRect(x - w / 2 - 10, -h - 10, w + 20, h + 10)
    // tool wall and a bench inside
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(x - w / 2 + 6, -h + 8, w - 12, 3)
    for (let k = 0; k < 5; k++) ctx.fillRect(x - w / 2 + 10 + k * ((w - 20) / 5), -h + 11, 3, 8 + (k % 2) * 4)
    ctx.fillRect(x - w / 2 + 6, -16, w - 12, 3)
    ctx.fillRect(x - w / 2 + 8, -13, 3, 13)
    ctx.fillRect(x + w / 2 - 11, -13, 3, 13)
  }
  // rolled-up door
  box(ctx, x - w / 2 - 2, -h - 8, w + 4, 10, PALETTE.concrete, { side: 'bottom', from: 0.5 })
  ink(ctx, interior, 2)
  // bay number plate
  box(ctx, x - 8, -h - 24, 16, 12, PALETTE.paper, { side: 'none', ink: 1.5 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 1.5 + (i - 1) * 3, -h - 21, 3, 6)
}

/** A stack of tyres. */
function tyres(ctx: CanvasRenderingContext2D, x: number, groundY: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const y = groundY - 5 - i * 9
    const p = new Path2D()
    p.ellipse(x, y, 11, 5, 0, 0, Math.PI * 2)
    ctx.fillStyle = PALETTE.ink
    ctx.fill(p)
    ctx.strokeStyle = PALETTE.concrete
    ctx.lineWidth = 1
    ctx.stroke(p)
  }
}

export const pits: Building = {
  key: 'pits',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 62)
    const accent = accentOf(spec)
    // pit building: two garages on the left, the office on the right
    box(ctx, -220, -78, 300, 78, PALETTE.wall, { side: 'right', from: 0.7 })
    garage(ctx, spec, -150, 90, 56, 1)
    garage(ctx, spec, -40, 90, 56, 2)
    slab(ctx, -232, -88, 322, 10)
    // accent stripe across the top of the garages
    ctx.fillStyle = accent
    ctx.fillRect(-220, -78, 300, 6)
    // pit office: two storeys, glass on top, terrace with a railing
    box(ctx, 70, -120, 150, 120, PALETTE.wallLight, { side: 'right', from: 0.6 })
    glassWall(ctx, spec, 80, -110, 130, 34, { rows: 1, cols: 6, warm: 1, pink: 0 })
    windowAt(ctx, spec, 90, -60, 24, 20, PALETTE.windowWarm, true, 4)
    windowAt(ctx, spec, 130, -60, 24, 20, PALETTE.windowCool, true, 5)
    windowAt(ctx, spec, 170, -60, 24, 20, PALETTE.windowWarm, false, 6)
    box(ctx, 110, -30, 24, 30, PALETTE.wallDark, { side: 'none' })
    slab(ctx, 60, -132, 170, 12)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = 64; x <= 226; x += 9) {
      ctx.moveTo(x, -132)
      ctx.lineTo(x, -146)
    }
    ctx.moveTo(62, -146)
    ctx.lineTo(228, -146)
    ctx.stroke()
    // checkered flags on the office roof, an accent flag on the garages
    flag(ctx, spec, 90, -146, 12, accent, { checkered: true, poleH: 24, w: 20 })
    flag(ctx, spec, 200, -146, 12, accent, { checkered: true, poleH: 24, w: 20 })
    flag(ctx, spec, -220, -88, 11, accent, { poleH: 26, w: 18 })
    // pit lane line and the race car in front of bay 1
    ctx.fillStyle = PALETTE.paper
    ctx.fillRect(-240, -3, 480, 3)
    ctx.fillStyle = PALETTE.ink
    for (let x = -240; x < 240; x += 24) ctx.fillRect(x, -3, 12, 3)
    car(ctx, spec, -150, 0, 84, accent, 'race')
    tyres(ctx, -230, 0, 3)
    tyres(ctx, -96, 0, 2)
    // cones along the lane
    for (const cx of [-60, 40, 60]) cone(ctx, cx, 0, 12)
    // light pole over the lane
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(236, -140, 3, 140)
    ctx.fillRect(210, -140, 29, 3)
    ctx.fillStyle = spec.lit ? PALETTE.windowCool : PALETTE.glass
    ctx.fillRect(208, -138, 16, 5)
    ink(ctx, rect(208, -138, 16, 5), 1.2)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowCool, 0.08)
      ctx.fill(circle(216, -60, 70))
    }
    foregroundBushes(ctx, spec, WIDTH - 20)
  },
}
