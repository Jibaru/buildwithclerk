import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  accentOf,
  awning,
  backdropTrees,
  box,
  cart,
  chimney,
  door,
  foregroundBushes,
  glassWall,
  hatchRect,
  polyShaded,
  stringLights,
  windowAt,
} from './parts'
import type { Building } from './types'

const WIDTH = 400
const HEIGHT = 190

export const tent: Building = {
  key: 'tent',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 70)
    const accent = accentOf(spec)
    // workshop house on the left with a pitched roof
    box(ctx, -180, -90, 150, 90, PALETTE.wallLight, { side: 'right', from: 0.62 })
    const roof = [
      [-190, -88],
      [-105, -146],
      [-20, -88],
    ] as const
    polyShaded(ctx, roof, PALETTE.wallDark, { side: 'right', from: 0.5 })
    ctx.save()
    ctx.clip(poly(roof))
    hatchRect(ctx, -190, -146, 170, 58, 0.3, 7)
    ctx.restore()
    chimney(ctx, spec, -40, -100, 12, 30)
    // attic window and the shop window with things on shelves
    windowAt(ctx, spec, -115, -124, 20, 18, PALETTE.windowPink, true, 1)
    glassWall(ctx, spec, -170, -70, 80, 50, { rows: 1, cols: 1, warm: 1, pink: 0, furniture: false })
    if (spec.lit) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(-166, -46, 72, 2)
      ctx.fillRect(-166, -32, 72, 2)
      const items = [
        PALETTE.purpleLight,
        '#e0524f',
        PALETTE.windowCool,
        PALETTE.windowHot,
        PALETTE.ink,
      ] as const
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = items[i] ?? PALETTE.ink
        ctx.fillRect(-160 + i * 14, -56 + (i % 2) * 2, 8, 10 - (i % 2) * 2)
        ctx.fillStyle = items[(i + 2) % items.length] ?? PALETTE.ink
        ctx.fillRect(-158 + i * 14, -42, 6, 10)
      }
    }
    awning(ctx, -176, -76, 92, 10, accent)
    door(ctx, spec, -60, 0, 18, 40)
    box(ctx, -120, -30, 24, 30, PALETTE.wallDark, { side: 'none', ink: 1.5 })
    // the long tent to the right
    const tx0 = -10
    const tx1 = 170
    const ridgeY = -92
    polyShaded(
      ctx,
      [
        [tx0 - 16, 0],
        [tx0 + 20, ridgeY],
        [tx1 - 20, ridgeY],
        [tx1 + 16, 0],
      ],
      PALETTE.paper,
      { side: 'right', from: 0.6, alpha: 0.5 },
    )
    // stripes
    ctx.save()
    ctx.clip(
      poly([
        [tx0 - 16, 0],
        [tx0 + 20, ridgeY],
        [tx1 - 20, ridgeY],
        [tx1 + 16, 0],
      ]),
    )
    ctx.fillStyle = accent
    for (let x = tx0 - 10; x < tx1 + 16; x += 28) {
      ctx.fill(
        poly([
          [x, 0],
          [x + 10, ridgeY],
          [x + 24, ridgeY],
          [x + 14, 0],
        ]),
      )
    }
    ctx.restore()
    // open front flap showing a lit interior with a workbench
    const openW = 56
    const ox = 80
    const flap = poly([
      [ox - openW / 2, 0],
      [ox - openW / 2 + 10, ridgeY + 14],
      [ox + openW / 2 - 10, ridgeY + 14],
      [ox + openW / 2, 0],
    ])
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fill(flap)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowWarm, 0.2)
      ctx.fillRect(ox - openW / 2 - 20, -40, openW + 40, 40)
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(ox - 20, -26, 40, 3)
      ctx.fillRect(ox - 16, -23, 3, 23)
      ctx.fillRect(ox + 13, -23, 3, 23)
      ctx.fillRect(ox - 6, -36, 12, 10)
      ctx.fillRect(ox - 1, ridgeY + 14, 2, 20)
      ctx.fillStyle = PALETTE.windowWarm
      ctx.fillRect(ox - 5, ridgeY + 34, 10, 4)
    }
    ink(ctx, flap, 2)
    // guy ropes and pegs, ridge pole finials
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(tx0 + 20, ridgeY)
    ctx.lineTo(tx0 - 36, 0)
    ctx.moveTo(tx1 - 20, ridgeY)
    ctx.lineTo(tx1 + 38, 0)
    ctx.stroke()
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(tx0 + 18, ridgeY - 8, 4, 8)
    ctx.fillRect(tx1 - 22, ridgeY - 8, 4, 8)
    // string lights between the house and the tent
    stringLights(ctx, spec, -22, -96, tx0 + 20, ridgeY - 2, 5, 8)
    stringLights(ctx, spec, tx0 + 20, ridgeY - 2, tx1 - 20, ridgeY - 2, 10, 12)
    // the cart of makes outside and a sign
    cart(ctx, spec, 200, 0, 44, true)
    box(ctx, -40, -118, 46, 18, accent, { side: 'right', from: 0.7, alpha: 0.4 })
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-34, -112, 30, 5)
    ink(ctx, rect(-40, -118, 46, 18), 1.5)
    foregroundBushes(ctx, spec, WIDTH - 60)
  },
}
