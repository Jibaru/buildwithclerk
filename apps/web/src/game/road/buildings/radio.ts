import { PALETTE, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  billboard,
  box,
  dish,
  door,
  foregroundBushes,
  glassWall,
  lampPost,
  slab,
  windowGrid,
} from './parts'
import type { Building } from './types'

const WIDTH = 320
const HEIGHT = 320

export const radio: Building = {
  key: 'radio',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 70)
    const accent = accentOf(spec)
    // low annex on the left
    box(ctx, -150, -70, 70, 70, PALETTE.wallDark, { side: 'right', from: 0.6 })
    glassWall(ctx, spec, -142, -62, 54, 30, { rows: 1, cols: 3, warm: 1 })
    slab(ctx, -158, -80, 88, 10)
    // main block with a window grid
    box(ctx, -90, -236, 180, 236, PALETTE.wall, { side: 'right', from: 0.62 })
    // accent band on the top floor
    ctx.fillStyle = accent
    ctx.fillRect(-90, -236, 180, 14)
    ctx.fillStyle = withAlpha(PALETTE.ink, 0.6)
    ctx.fillRect(-90, -224, 180, 2)
    windowGrid(ctx, spec, -74, -210, 5, 7, 20, 14, 12, 12, { pink: 0.1, off: 0.16 })
    // lobby
    glassWall(ctx, spec, -80, -40, 160, 34, { rows: 1, cols: 7, warm: 1, pink: 0 })
    door(ctx, spec, 0, 0, 20, 36)
    slab(ctx, -100, -48, 200, 8, PALETTE.concreteLight)
    slab(ctx, -100, -248, 200, 12)
    // roof: dish, plant room and antenna mast with beacons
    box(ctx, 40, -270, 40, 22, PALETTE.wallLight, { side: 'right', from: 0.6 })
    dish(ctx, -46, -282, 34, PALETTE.concreteLight, -0.5)
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(58, -316, 3, 46)
    ctx.fillRect(50, -300, 19, 2)
    beacon(ctx, spec, 59.5, -318, 0, 3)
    beacon(ctx, spec, 59.5, -296, 1.5, 2)
    // the big billboard on the roof, in the accent colour
    billboard(ctx, spec, 70, -300, 90, 44, { legs: 52 })
    lampPost(ctx, spec, -112, 0, 50)
    lampPost(ctx, spec, 112, 0, 50)
    foregroundBushes(ctx, spec, WIDTH - 60)
  },
}
