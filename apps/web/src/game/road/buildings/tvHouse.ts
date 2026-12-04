import { ink, PALETTE, poly, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  box,
  car,
  chimney,
  dish,
  door,
  fence,
  foregroundBushes,
  hatchRect,
  paving,
  polyShaded,
  windowAt,
} from './parts'
import type { Building } from './types'

const WIDTH = 300
const HEIGHT = 220

export const tvHouse: Building = {
  key: 'tvHouse',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH, 0, 64)
    // house body
    box(ctx, -100, -84, 160, 84, PALETTE.wallLight, { side: 'right', from: 0.6 })
    // siding lines
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.35)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let y = -74; y < -4; y += 8) {
      ctx.moveTo(-98, y)
      ctx.lineTo(58, y)
    }
    ctx.stroke()
    // pitched roof with hatched shingles
    const roofPts = [
      [-112, -82],
      [-20, -146],
      [72, -82],
    ] as const
    polyShaded(ctx, roofPts, PALETTE.wallDark, { side: 'right', from: 0.5 })
    ctx.save()
    ctx.clip(poly(roofPts))
    hatchRect(ctx, -112, -146, 184, 64, 0.35, 7)
    ctx.restore()
    chimney(ctx, spec, 40, -104, 14, 32)
    // windows and door
    windowAt(ctx, spec, -84, -66, 26, 24, PALETTE.windowWarm, true, 1)
    windowAt(ctx, spec, 14, -66, 26, 24, PALETTE.windowCool, true, 2)
    // TV glow in the living room: the cool window pulses softly
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowCool, 0.2 + 0.1 * Math.sin(spec.time * 3.1))
      ctx.fillRect(14, -66, 26, 24)
    }
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    for (const wx of [-84, 14]) {
      ctx.beginPath()
      ctx.moveTo(wx + 13, -66)
      ctx.lineTo(wx + 13, -42)
      ctx.moveTo(wx, -54)
      ctx.lineTo(wx + 26, -54)
      ctx.stroke()
    }
    door(ctx, spec, -36, 0, 18, 34)
    // porch roof and light
    box(ctx, -56, -40, 40, 5, PALETTE.concrete, { side: 'bottom', from: 0.5, ink: 1.5 })
    ctx.fillStyle = PALETTE.concrete
    ctx.fillRect(-54, -35, 3, 35)
    ctx.fillRect(-19, -35, 3, 35)
    // the comically large dish, braced to the ridge
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-22, -150, 4, 8)
    dish(ctx, -20, -196, 58, PALETTE.concreteLight, -0.7)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-20, -148)
    ctx.lineTo(-50, -124)
    ctx.moveTo(-20, -148)
    ctx.lineTo(10, -124)
    ctx.stroke()
    beacon(ctx, spec, -72, -190, 1, 2.2)
    // driveway with the family car
    paving(ctx, 68, 0, 84, 6)
    car(ctx, spec, 112, 0, 70, accentOf(spec), 'sedan')
    // fence on the left
    fence(ctx, -150, 0, 46, 22, 'wood')
    // mailbox
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-124, -24, 2, 24)
    box(ctx, -130, -32, 14, 9, accentOf(spec), { side: 'right', from: 0.6, ink: 1.5 })
    ink(
      ctx,
      poly([
        [-130, -32],
        [-116, -32],
      ]),
      1.5,
    )
    foregroundBushes(ctx, spec, WIDTH - 50)
  },
}
