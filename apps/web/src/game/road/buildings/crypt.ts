import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import { accentOf, box, fence, lampPost, pine, polyShaded, rock, shadePath, tree, windowAt } from './parts'
import type { Building } from './types'

const WIDTH = 340
const HEIGHT = 200

function headstone(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  h: number,
  cross = false,
): void {
  if (cross) {
    box(ctx, x - 2.5, groundY - h, 5, h, PALETTE.stone, { side: 'right', ink: 1.2 })
    box(ctx, x - 7, groundY - h + 6, 14, 4, PALETTE.stone, { side: 'none', ink: 1.2 })
    return
  }
  const p = new Path2D()
  p.moveTo(x - 7, groundY)
  p.lineTo(x - 7, groundY - h + 7)
  p.arc(x, groundY - h + 7, 7, Math.PI, 0)
  p.lineTo(x + 7, groundY)
  p.closePath()
  shadePath(
    ctx,
    p,
    PALETTE.stone,
    { x: x - 7, y: groundY - h, w: 14, h },
    { side: 'right', from: 0.55, ink: 1.2 },
  )
}

export const crypt: Building = {
  key: 'crypt',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    pine(ctx, -150, 0, 150)
    pine(ctx, -110, 0, 120)
    pine(ctx, 150, 0, 160)
    pine(ctx, 112, 0, 110)
    tree(ctx, 190, 0, 60, spec.seed + 2)
    tree(ctx, -195, 0, 54, spec.seed + 3)
    const accent = accentOf(spec)
    // steps and the crypt body
    box(ctx, -80, -10, 160, 10, PALETTE.stone, { side: 'right', from: 0.7 })
    box(ctx, -70, -18, 140, 8, PALETTE.stone, { side: 'right', from: 0.7 })
    box(ctx, -60, -92, 120, 74, PALETTE.wallLight, { side: 'right', from: 0.6, alpha: 0.6 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let y = -80; y < -18; y += 12) {
      ctx.moveTo(-58, y)
      ctx.lineTo(58, y)
    }
    ctx.stroke()
    // pilasters and pediment
    for (const px of [-56, 44]) {
      box(ctx, px, -92, 12, 74, PALETTE.concrete, { side: 'right', from: 0.6, ink: 1.5 })
    }
    box(ctx, -66, -100, 132, 8, PALETTE.concrete, { side: 'bottom', from: 0.5 })
    polyShaded(
      ctx,
      [
        [-70, -100],
        [0, -136],
        [70, -100],
      ],
      PALETTE.stone,
      { side: 'right', from: 0.5 },
    )
    polyShaded(
      ctx,
      [
        [-54, -103],
        [0, -130],
        [54, -103],
      ],
      PALETTE.wallDark,
      { side: 'none', ink: 1.5 },
    )
    // a dim light inside the pediment oculus
    windowAt(ctx, spec, -6, -120, 12, 10, PALETTE.windowCool, true, 1)
    // the iron door, ajar with a faint glow
    const doorPath = new Path2D()
    doorPath.moveTo(-18, -18)
    doorPath.lineTo(-18, -58)
    doorPath.arc(0, -58, 18, Math.PI, 0)
    doorPath.lineTo(18, -18)
    doorPath.closePath()
    ctx.fillStyle = PALETTE.wallDark
    ctx.fill(doorPath)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(accent, 0.55 + 0.1 * Math.sin(spec.time * 1.3))
      ctx.fillRect(-18, -72, 7, 54)
    }
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = -12; x <= 12; x += 6) {
      ctx.moveTo(x, -72)
      ctx.lineTo(x, -20)
    }
    ctx.stroke()
    ink(ctx, doorPath, 2)
    // cross on top, name plaque in the accent
    headstone(ctx, 0, -136, 22, true)
    box(ctx, -24, -88, 48, 8, accent, { side: 'right', from: 0.7, alpha: 0.4, ink: 1.5 })
    // iron fences either side with headstones behind them
    headstone(ctx, -124, 0, 22)
    headstone(ctx, -100, 0, 16)
    headstone(ctx, 104, 0, 20)
    headstone(ctx, 128, 0, 26, true)
    fence(ctx, -170, 0, 100, 30, 'iron')
    fence(ctx, 70, 0, 100, 30, 'iron')
    // gate pillars with double lamp posts
    for (const px of [-70, 70]) {
      box(ctx, px - 6, -40, 12, 40, PALETTE.stone, { side: 'right', from: 0.6 })
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(px - 7, -42, 14, 3)
    }
    lampPost(ctx, spec, -90, 0, 68, { double: true })
    lampPost(ctx, spec, 90, 0, 68, { double: true })
    rock(ctx, -180, 0, 22, spec.seed + 4)
    rock(ctx, 178, 0, 26, spec.seed + 5)
    ink(ctx, rect(-80, -10, 160, 10), 1.5)
    ctx.fillStyle = PALETTE.ink
    ctx.fill(
      poly([
        [-18, -18],
        [18, -18],
        [18, -16],
        [-18, -16],
      ]),
    )
  },
}
