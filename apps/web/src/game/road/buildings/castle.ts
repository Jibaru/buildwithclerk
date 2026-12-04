import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import { accentOf, backdropTrees, box, flag, foregroundBushes, polyShaded, windowAt } from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 480
const HEIGHT = 300

/** Crenellations along the top of a wall between x0 and x1 at height `top`. */
function battlements(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  top: number,
  color: string,
): void {
  const n = Math.max(2, Math.floor((x1 - x0) / 14))
  const w = (x1 - x0) / n
  for (let i = 0; i < n; i += 2) {
    box(ctx, x0 + i * w, top - 8, w, 9, color, { side: 'right', from: 0.6, ink: 1.5 })
  }
}

function castleTower(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  w: number,
  h: number,
  i: number,
) {
  const color = PALETTE.stone
  box(ctx, x - w / 2, -h, w, h, color, { side: 'right', from: 0.55 })
  // stone courses
  ctx.strokeStyle = withAlpha(PALETTE.ink, 0.5)
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let y = -h + 20; y < -10; y += 14) {
    ctx.moveTo(x - w / 2 + 2, y)
    ctx.lineTo(x + w / 2 - 2, y)
  }
  ctx.stroke()
  battlements(ctx, x - w / 2 - 4, x + w / 2 + 4, -h, PALETTE.stone)
  // pointed roof
  polyShaded(
    ctx,
    [
      [x - w / 2 - 6, -h - 8],
      [x, -h - w * 0.9],
      [x + w / 2 + 6, -h - 8],
    ],
    PALETTE.wallDark,
    { side: 'right', from: 0.5 },
  )
  // arrow-slit windows
  windowAt(ctx, spec, x - 3, -h * 0.72, 6, 14, PALETTE.windowWarm, true, i)
  windowAt(ctx, spec, x - 3, -h * 0.42, 6, 14, PALETTE.windowHot, i % 2 === 0, i + 3)
  flag(ctx, spec, x, -h - w * 0.9 + 2, 9, accentOf(spec), { poleH: 22, w: 16 })
}

export const castle: Building = {
  key: 'castle',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 20, 0, 70)
    const accent = accentOf(spec)
    // rear keep
    box(ctx, -70, -190, 140, 120, PALETTE.wall, { side: 'right', from: 0.6 })
    battlements(ctx, -74, 74, -190, PALETTE.wall)
    windowAt(ctx, spec, -40, -170, 12, 18, PALETTE.windowWarm, true, 11)
    windowAt(ctx, spec, 28, -170, 12, 18, PALETTE.windowPink, true, 12)
    windowAt(ctx, spec, -6, -175, 12, 18, PALETTE.windowWarm, true, 13)
    // outer towers
    castleTower(ctx, spec, -205, 50, 200, 0)
    castleTower(ctx, spec, 205, 50, 200, 1)
    // curtain walls
    box(ctx, -185, -120, 120, 120, PALETTE.stone, { side: 'right', from: 0.7 })
    box(ctx, 65, -120, 120, 120, PALETTE.stone, { side: 'right', from: 0.6 })
    battlements(ctx, -185, -65, -120, PALETTE.stone)
    battlements(ctx, 65, 185, -120, PALETTE.stone)
    for (let i = 0; i < 3; i++) {
      windowAt(ctx, spec, -160 + i * 36, -90, 8, 16, PALETTE.windowWarm, i !== 1, 20 + i)
      windowAt(ctx, spec, 86 + i * 36, -90, 8, 16, PALETTE.windowWarm, true, 24 + i)
    }
    // gate towers and gatehouse
    castleTower(ctx, spec, -70, 42, 160, 2)
    castleTower(ctx, spec, 70, 42, 160, 3)
    box(ctx, -50, -130, 100, 130, PALETTE.stone, { side: 'right', from: 0.65 })
    battlements(ctx, -50, 50, -130, PALETTE.stone)
    // gate arch with warm light inside
    const arch = new Path2D()
    arch.moveTo(-26, 0)
    arch.lineTo(-26, -40)
    arch.arc(0, -40, 26, Math.PI, 0)
    arch.lineTo(26, 0)
    arch.closePath()
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fill(arch)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowWarm, 0.25)
      ctx.fillRect(-60, -70, 120, 70)
    }
    // portcullis bars
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let x = -18; x <= 18; x += 9) {
      ctx.moveTo(x, -62)
      ctx.lineTo(x, -8)
    }
    ctx.moveTo(-24, -30)
    ctx.lineTo(24, -30)
    ctx.stroke()
    ink(ctx, arch, 2)
    // long banners either side of the gate
    for (const bx of [-40, 26]) {
      polyShaded(
        ctx,
        [
          [bx, -118],
          [bx + 14, -118],
          [bx + 14, -70],
          [bx + 7, -62],
          [bx, -70],
        ],
        accent,
        { side: 'right', from: 0.6, ink: 1.5 },
      )
      ctx.fillStyle = withAlpha(PALETTE.paper, 0.8)
      ctx.fillRect(bx + 4, -108, 6, 6)
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(bx - 2, -120, 18, 2)
    }
    // torches at the gate
    for (const tx of [-34, 34]) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(tx - 1.5, -58, 3, 14)
      if (spec.lit) {
        const g = ctx.createRadialGradient(tx, -62, 0, tx, -62, 22)
        g.addColorStop(0, withAlpha(PALETTE.windowHot, 0.5))
        g.addColorStop(1, withAlpha(PALETTE.windowHot, 0))
        ctx.fillStyle = g
        ctx.fillRect(tx - 22, -84, 44, 44)
        ctx.fillStyle = PALETTE.windowWarm
      } else {
        ctx.fillStyle = PALETTE.glass
      }
      ctx.fill(
        poly([
          [tx - 3, -58],
          [tx, -68],
          [tx + 3, -58],
        ]),
      )
      ink(ctx, rect(tx - 3, -58, 6, 3), 1.2)
    }
    // moat edge stones
    box(ctx, -190, -6, 380, 6, PALETTE.wallDark, { side: 'none' })
    foregroundBushes(ctx, spec, WIDTH - 40)
  },
}
