import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import { box, bush, circle, glassWall, polyShaded, rock, shadePath, tree, water } from './parts'
import type { Building } from './types'

const WIDTH = 320
const HEIGHT = 300

export const lighthouse: Building = {
  key: 'lighthouse',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    const lampX = -20
    const lampY = -232
    tree(ctx, -140, 0, 70, spec.seed + 1)
    tree(ctx, -105, 0, 56, spec.seed + 2)
    // rotating beam, drawn behind the tower so the lantern room sits on top of it
    const angle = spec.time * 0.9
    if (spec.lit) {
      for (const [spread, alpha] of [
        [0.16, 0.12],
        [0.07, 0.2],
      ] as const) {
        for (const dir of [0, Math.PI]) {
          const a = angle + dir
          const len = 260
          const beam = poly([
            [lampX, lampY],
            [lampX + Math.cos(a - spread) * len, lampY + Math.sin(a - spread) * len * 0.5],
            [lampX + Math.cos(a + spread) * len, lampY + Math.sin(a + spread) * len * 0.5],
          ])
          ctx.fillStyle = withAlpha(PALETTE.windowWarm, alpha)
          ctx.fill(beam)
        }
      }
    }
    // water across the whole footprint, reflecting the lamp and dock lights
    water(ctx, spec, -170, -16, 340, 16, [
      { x: lampX, color: PALETTE.windowWarm, w: 20 },
      { x: 120, color: PALETTE.windowHot, w: 8 },
    ])
    // rocks the tower stands on
    rock(ctx, -60, -8, 70, spec.seed + 3)
    rock(ctx, 20, -8, 90, spec.seed + 4)
    rock(ctx, -20, -8, 110, spec.seed + 5)
    // tapered tower in paper with red bands
    const baseY = -40
    const topY = -214
    const tower = [
      [-48, baseY],
      [-34, topY],
      [-6, topY],
      [8, baseY],
    ] as const
    polyShaded(ctx, tower, PALETTE.paper, { side: 'right', from: 0.55, alpha: 0.5 })
    ctx.save()
    ctx.clip(poly(tower))
    ctx.fillStyle = '#e0524f'
    for (let i = 0; i < 3; i++) {
      const y = baseY - 30 - i * 56
      ctx.fillRect(-60, y - 20, 90, 22)
    }
    ctx.globalAlpha = 0.45
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-4, topY, 20, baseY - topY)
    ctx.restore()
    ink(ctx, poly(tower), 2)
    // door and small windows
    box(ctx, -28, baseY - 24, 12, 24, PALETTE.wallDark, { side: 'none', ink: 1.5 })
    for (let i = 0; i < 2; i++) {
      const wy = baseY - 70 - i * 56
      ctx.fillStyle = spec.lit ? PALETTE.windowWarm : PALETTE.glass
      ctx.fillRect(-24, wy, 8, 12)
      ink(ctx, rect(-24, wy, 8, 12), 1.2)
    }
    // gallery, lantern room and cap
    box(ctx, -40, topY, 40, 6, PALETTE.wallDark, { side: 'none' })
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = -38; x <= -2; x += 6) {
      ctx.moveTo(x, topY)
      ctx.lineTo(x, topY - 8)
    }
    ctx.moveTo(-40, topY - 8)
    ctx.lineTo(0, topY - 8)
    ctx.stroke()
    glassWall(ctx, spec, -34, topY - 32, 28, 32, { rows: 1, cols: 3, warm: 1, pink: 0, furniture: false })
    if (spec.lit) {
      const g = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, 60)
      g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.6))
      g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
      ctx.fillStyle = g
      ctx.fillRect(lampX - 60, lampY - 60, 120, 120)
      ctx.fillStyle = PALETTE.paper
      ctx.fill(circle(lampX, lampY, 5))
    }
    const cap = poly([
      [-40, topY - 32],
      [-20, topY - 52],
      [0, topY - 32],
    ])
    shadePath(ctx, cap, '#e0524f', { x: -40, y: topY - 52, w: 40, h: 20 }, { side: 'right' })
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-21, topY - 62, 2, 10)
    // keeper's cottage on the left shore
    box(ctx, -130, -46, 60, 38, PALETTE.wallLight, { side: 'right', from: 0.6 })
    polyShaded(
      ctx,
      [
        [-136, -46],
        [-100, -72],
        [-64, -46],
      ],
      PALETTE.wallDark,
      { side: 'right' },
    )
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fillRect(-120, -36, 12, 12)
    ctx.fillRect(-94, -36, 12, 12)
    ink(ctx, rect(-120, -36, 12, 12), 1.2)
    ink(ctx, rect(-94, -36, 12, 12), 1.2)
    // dock on the right
    for (const px of [60, 100, 140]) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(px - 2, -24, 4, 24)
    }
    box(ctx, 48, -22, 110, 6, PALETTE.wood, { side: 'right', from: 0.6 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.5)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = 56; x < 156; x += 8) {
      ctx.moveTo(x, -22)
      ctx.lineTo(x, -16)
    }
    ctx.stroke()
    // dock lamp and a moored boat
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(118, -52, 3, 30)
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fill(circle(119.5, -54, 4))
    ink(ctx, circle(119.5, -54, 4), 1.2)
    const boat = poly([
      [92, -16],
      [100, -4],
      [138, -4],
      [148, -16],
    ])
    shadePath(ctx, boat, PALETTE.wood, { x: 92, y: -16, w: 56, h: 12 }, { side: 'right', from: 0.6 })
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(118, -44, 2, 28)
    bush(ctx, -70, 0, 40, spec.seed + 6)
    rock(ctx, 160, 0, 26, spec.seed + 7)
  },
}
