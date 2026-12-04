import { PALETTE, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  billboard,
  box,
  car,
  dish,
  door,
  foregroundBushes,
  glassWall,
  lampPost,
  slab,
  windowGrid,
} from './parts'
import type { Building } from './types'

const WIDTH = 400
const HEIGHT = 260

export const broadcast: Building = {
  key: 'broadcast',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 66)
    const accent = accentOf(spec)
    // studio block
    box(ctx, -110, -180, 180, 180, PALETTE.wall, { side: 'right', from: 0.62 })
    // a lit "ON AIR" band on the top floor
    ctx.fillStyle = spec.lit ? '#e0524f' : PALETTE.stone
    ctx.fillRect(-110, -176, 180, 10)
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-40, -173, 40, 4)
    windowGrid(ctx, spec, -96, -156, 5, 4, 22, 16, 14, 14, { pink: 0.1, off: 0.14 })
    // the studio: a wide glass window with silhouettes at desks
    glassWall(ctx, spec, -100, -44, 160, 38, { rows: 1, cols: 6, warm: 1, pink: 0, seed: 4 })
    door(ctx, spec, 50, 0, 18, 32)
    slab(ctx, -120, -52, 200, 8, PALETTE.concreteLight)
    slab(ctx, -120, -190, 200, 10)
    // roof mast with beacons and a small dish
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-40, -256, 4, 66)
    ctx.fillRect(-52, -232, 28, 2)
    ctx.fillRect(-48, -214, 20, 2)
    beacon(ctx, spec, -38, -258, 0, 3)
    beacon(ctx, spec, -38, -236, 1.4, 2)
    dish(ctx, 30, -212, 22, PALETTE.concreteLight, -0.5)
    billboard(ctx, spec, -112, -220, 60, 24, { legs: 20, lights: false })
    // two uplink dishes beside the building on pedestals
    for (const [dx, dr, phase] of [
      [122, 42, 0.6],
      [176, 30, 2.2],
    ] as const) {
      box(ctx, dx - 10, -34, 20, 34, PALETTE.concrete, { side: 'right', from: 0.6 })
      box(ctx, dx - 16, -6, 32, 6, PALETTE.stone, { side: 'right', from: 0.6, ink: 1.5 })
      dish(ctx, dx, -34 - dr * 0.9, dr, PALETTE.concreteLight, -0.6)
      beacon(
        ctx,
        spec,
        dx + Math.sin(-0.6) * dr * 0.9,
        -34 - dr * 0.9 - Math.cos(-0.6) * dr * 0.9 - 4,
        phase,
        2,
      )
    }
    // the broadcast van outside, with its own small dish and a cable to the building
    car(ctx, spec, -160, 0, 76, PALETTE.paper, 'van')
    ctx.fillStyle = accent
    ctx.fillRect(-190, -22, 50, 5)
    dish(ctx, -170, -40, 12, PALETTE.concreteLight, -0.6)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-124, -4)
    ctx.quadraticCurveTo(-116, 4, -108, -2)
    ctx.stroke()
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowCool, 0.9)
      ctx.fillRect(-176, -40, 2, 2)
    }
    lampPost(ctx, spec, 90, 0, 54)
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
