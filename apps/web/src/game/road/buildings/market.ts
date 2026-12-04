import { ink, PALETTE, rng } from '../style'
import {
  accentOf,
  backdropTrees,
  box,
  circle,
  crate,
  foregroundBushes,
  paperLantern,
  person,
  stall,
  stringLights,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 400
const HEIGHT = 170

/** Rows of fruit on a counter: three colours of stacked circles. */
function fruit(ctx: CanvasRenderingContext2D, spec: BuildingSpec, x: number, y: number, w: number): void {
  const colors = ['#ff7a4d', PALETTE.windowWarm, '#8bd36b', PALETTE.purpleLight] as const
  const r = rng(spec.seed + Math.round(x))
  const piles = 3
  for (let p = 0; p < piles; p++) {
    const px = x - w / 2 + (w * (p + 0.5)) / piles
    const color = colors[Math.floor(r() * colors.length)] ?? PALETTE.windowWarm
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 3 - row; i++) {
        const c = circle(px - 6 + i * 6 + row * 3, y - 3 - row * 5, 3.2)
        ctx.fillStyle = color
        ctx.fill(c)
        ink(ctx, c, 1)
      }
    }
  }
}

export const market: Building = {
  key: 'market',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 72)
    const accent = accentOf(spec)
    // a low back wall with a market sign
    box(ctx, -190, -70, 380, 70, PALETTE.wallDark, { side: 'right', from: 0.7 })
    box(ctx, -60, -104, 120, 26, accent, { side: 'right', from: 0.7, alpha: 0.4 })
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-42, -96, 60, 6)
    ctx.fillRect(-42, -86, 84, 4)
    // string lights across the whole market
    stringLights(ctx, spec, -190, -72, -20, -72, 9, 10)
    stringLights(ctx, spec, -20, -72, 190, -72, 11, 10)
    // three stalls
    const stallColors = [accent, PALETTE.windowHot, PALETTE.purpleLight] as const
    for (const [i, sx] of [-125, 0, 125].entries()) {
      const color = stallColors[i] ?? accent
      stall(ctx, spec, sx, 0, 104, color, 60)
      fruit(ctx, spec, sx, -26, 70)
      paperLantern(ctx, spec, sx - 40, -62, i === 1 ? PALETTE.windowPink : PALETTE.windowWarm, i)
      paperLantern(ctx, spec, sx + 40, -62, PALETTE.windowWarm, i + 5)
    }
    // crates and sacks between stalls
    crate(ctx, -62, 0, 14)
    crate(ctx, -62, -14, 12)
    crate(ctx, 64, 0, 14)
    crate(ctx, 78, 0, 12)
    crate(ctx, 190, 0, 14)
    // a stallholder and a shopper
    person(ctx, spec, -150, 0, 28, PALETTE.ink, { hat: true })
    person(ctx, spec, 40, 0, 26)
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
