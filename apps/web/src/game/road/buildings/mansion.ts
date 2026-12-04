import { ink, PALETTE, rect, withAlpha } from '../style'
import { backdropTrees, box, foregroundBushes, glassWall, parasol, rock, slab, water } from './parts'
import type { Building } from './types'

const WIDTH = 500
const HEIGHT = 260

export const mansion: Building = {
  key: 'mansion',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 76)
    // stone base with coursing
    box(ctx, -210, -44, 270, 44, PALETTE.stone, { side: 'right', from: 0.6, alpha: 0.6 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.5)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let y = -34; y < 0; y += 11) {
      ctx.moveTo(-208, y)
      ctx.lineTo(58, y)
    }
    for (let x = -190; x < 60; x += 26) {
      ctx.moveTo(x, -44)
      ctx.lineTo(x, -33)
      ctx.moveTo(x + 13, -22)
      ctx.lineTo(x + 13, -11)
    }
    ctx.stroke()
    // pool to the right, fed by the waterfall off the base
    water(ctx, spec, 60, -16, 180, 16, [
      { x: 110, color: PALETTE.windowWarm, w: 24 },
      { x: 190, color: PALETTE.windowPink, w: 14 },
    ])
    box(ctx, 236, -18, 14, 18, PALETTE.stone, { side: 'right', from: 0.5, ink: 1.5 })
    // waterfall: broken vertical strokes falling into the pool
    ctx.strokeStyle = withAlpha(spec.lit ? PALETTE.windowCool : PALETTE.waterLight, 0.8)
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const x = 64 + i * 5
      const offset = ((spec.time * 40 + i * 9) % 28) - 4
      ctx.moveTo(x, -42 + offset)
      ctx.lineTo(x, -42 + offset + 12)
      ctx.moveTo(x, -42 + offset + 18)
      ctx.lineTo(x, Math.min(-16, -42 + offset + 26))
    }
    ctx.stroke()
    ctx.fillStyle = withAlpha(PALETTE.paper, 0.5)
    ctx.fillRect(62, -18, 32, 3)
    // lower glass floor on the base, set back a little
    box(ctx, -190, -116, 260, 72, PALETTE.wallDark, { side: 'right', from: 0.7 })
    glassWall(ctx, spec, -184, -110, 180, 62, { rows: 1, cols: 7, warm: 1, pink: 0.2, seed: 1 })
    // a timber-clad core beside the glass
    box(ctx, -2, -110, 66, 62, PALETTE.wood, { side: 'right', from: 0.55 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = 4; x < 64; x += 6) {
      ctx.moveTo(x, -110)
      ctx.lineTo(x, -48)
    }
    ctx.stroke()
    // the long cantilevered slab reaching out over the pool
    slab(ctx, -220, -128, 400, 12)
    // upper glass floor, pushed right so it hangs over the pool
    box(ctx, -130, -196, 290, 68, PALETTE.wallDark, { side: 'right', from: 0.75 })
    glassWall(ctx, spec, -124, -190, 276, 58, { rows: 1, cols: 10, warm: 1, pink: 0, seed: 2 })
    // a slender column under the overhang
    ctx.fillStyle = PALETTE.concrete
    ctx.fillRect(140, -116, 6, 100)
    ink(ctx, rect(140, -116, 6, 100), 1.5)
    slab(ctx, -150, -208, 330, 12)
    // roof terrace: planter and a parasol
    box(ctx, -140, -218, 50, 10, PALETTE.wallDark, { side: 'right', from: 0.6, ink: 1.5 })
    ctx.fillStyle = PALETTE.grass
    ctx.fillRect(-138, -224, 46, 6)
    ink(ctx, rect(-138, -224, 46, 6), 1.2)
    parasol(ctx, 120, -208, PALETTE.paper, 34, 36)
    // pool deck furniture: two loungers
    for (const lx of [150, 196]) {
      box(ctx, lx - 14, -22, 28, 4, PALETTE.paper, { side: 'none', ink: 1.5 })
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(lx - 12, -18, 2, 4)
      ctx.fillRect(lx + 10, -18, 2, 4)
    }
    // deck lights at the pool edge
    if (spec.lit) {
      for (const lx of [110, 190]) {
        const g = ctx.createRadialGradient(lx, -20, 0, lx, -20, 18)
        g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.5))
        g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
        ctx.fillStyle = g
        ctx.fillRect(lx - 18, -38, 36, 36)
      }
    }
    rock(ctx, -232, 0, 36, spec.seed + 5)
    rock(ctx, 40, 0, 44, spec.seed + 6)
    foregroundBushes(ctx, spec, WIDTH - 40)
  },
}
