import { PALETTE, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  bench,
  box,
  car,
  foregroundBushes,
  glassWall,
  hedge,
  lampPost,
  parasol,
  paving,
  slab,
  windowGrid,
} from './parts'
import type { Building } from './types'

const WIDTH = 360
const HEIGHT = 300

export const office: Building = {
  key: 'office',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 70)
    const accent = accentOf(spec)
    // side wing on the left with a terrace on top
    box(ctx, -170, -110, 80, 110, PALETTE.wallDark, { side: 'right', from: 0.6 })
    windowGrid(ctx, spec, -158, -98, 2, 3, 22, 16, 14, 12, { seed: 3, off: 0.2 })
    slab(ctx, -180, -120, 100, 10)
    // terrace furniture on the wing
    parasol(ctx, -150, -120, accent, 32, 34)
    parasol(ctx, -110, -120, PALETTE.paper, 30, 30)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = -178; x <= -82; x += 8) {
      ctx.moveTo(x, -120)
      ctx.lineTo(x, -130)
    }
    ctx.moveTo(-180, -130)
    ctx.lineTo(-80, -130)
    ctx.stroke()
    // main block
    box(ctx, -90, -240, 190, 240, PALETTE.wall, { side: 'right', from: 0.62 })
    // vertical accent fins between window bays
    ctx.fillStyle = withAlpha(PALETTE.concrete, 0.6)
    for (let i = 0; i <= 5; i++) ctx.fillRect(-88 + i * 37, -236, 3, 190)
    windowGrid(ctx, spec, -78, -224, 5, 8, 24, 14, 13, 8, { pink: 0.08, off: 0.15 })
    // lobby with a canopy
    glassWall(ctx, spec, -80, -44, 170, 38, { rows: 1, cols: 7, warm: 1, pink: 0, seed: 2 })
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-2, -44, 4, 38)
    slab(ctx, -100, -52, 210, 8, PALETTE.concreteLight)
    slab(ctx, -100, -250, 200, 10)
    // roof: plant room, accent sign and a beacon
    box(ctx, 40, -270, 40, 20, PALETTE.wallLight, { side: 'right', from: 0.6 })
    box(ctx, -70, -266, 80, 16, accent, { side: 'right', from: 0.7, alpha: 0.4 })
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-60, -261, 40, 6)
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(90, -292, 3, 42)
    beacon(ctx, spec, 91.5, -294, 0, 2.5)
    // forecourt: paving, benches, hedges, a sedan and lamps
    paving(ctx, -100, 0, 210, 6)
    bench(ctx, -50, -6, 30)
    bench(ctx, 60, -6, 30)
    hedge(ctx, 112, 0, 40, 14)
    hedge(ctx, -176, 0, 40, 14)
    car(ctx, spec, 150, 0, 72, PALETTE.wallLight, 'sedan')
    lampPost(ctx, spec, 112, 0, 56)
    lampPost(ctx, spec, -186, 0, 56)
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
