import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  backdropTrees,
  bench,
  box,
  circle,
  fountain,
  hedge,
  lampPost,
  paving,
  shadePath,
  tree,
} from './parts'
import type { Building } from './types'

const WIDTH = 360
const HEIGHT = 160

/** A big chess piece on a plinth: a pawn or a king, in paper or ink. */
function chessPiece(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  king: boolean,
  dark: boolean,
): void {
  const color = dark ? PALETTE.wallDark : PALETTE.paper
  const h = king ? 54 : 42
  box(ctx, x - 12, groundY - 8, 24, 8, PALETTE.stone, { side: 'right', from: 0.6, ink: 1.5 })
  const base = groundY - 8
  const body = new Path2D()
  body.moveTo(x - 10, base)
  body.lineTo(x - 10, base - 6)
  body.quadraticCurveTo(x - 3, base - h * 0.5, x - 4, base - h * 0.7)
  body.lineTo(x + 4, base - h * 0.7)
  body.quadraticCurveTo(x + 3, base - h * 0.5, x + 10, base - 6)
  body.lineTo(x + 10, base)
  body.closePath()
  shadePath(
    ctx,
    body,
    color,
    { x: x - 10, y: base - h * 0.7, w: 20, h: h * 0.7 },
    { side: 'right', ink: 1.5 },
  )
  if (king) {
    const crown = poly([
      [x - 7, base - h * 0.7],
      [x - 7, base - h * 0.92],
      [x, base - h * 0.84],
      [x + 7, base - h * 0.92],
      [x + 7, base - h * 0.7],
    ])
    shadePath(
      ctx,
      crown,
      color,
      { x: x - 7, y: base - h * 0.92, w: 14, h: h * 0.22 },
      { side: 'right', ink: 1.5 },
    )
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(x - 1, base - h - 2, 2, 8)
    ctx.fillRect(x - 3, base - h + 1, 6, 2)
  } else {
    const head = circle(x, base - h * 0.78, 7)
    shadePath(
      ctx,
      head,
      color,
      { x: x - 7, y: base - h * 0.78 - 7, w: 14, h: 14 },
      { side: 'right', ink: 1.5 },
    )
  }
}

export const plaza: Building = {
  key: 'plaza',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 80)
    tree(ctx, -40, 0, 70, spec.seed + 21)
    tree(ctx, 50, 0, 64, spec.seed + 22)
    // low wall behind the square, hedges along it
    box(ctx, -170, -22, 340, 22, PALETTE.stone, { side: 'right', from: 0.7 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.4)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = -160; x < 170; x += 20) {
      ctx.moveTo(x, -22)
      ctx.lineTo(x, 0)
    }
    ctx.moveTo(-170, -11)
    ctx.lineTo(170, -11)
    ctx.stroke()
    hedge(ctx, -168, -22, 60, 16)
    hedge(ctx, 108, -22, 60, 16)
    // the chess-board square
    paving(ctx, -160, 0, 320, 16, { checker: true, cell: 16 })
    // pieces either side of the fountain
    chessPiece(ctx, -112, 0, false, false)
    chessPiece(ctx, -76, 0, true, true)
    chessPiece(ctx, 76, 0, true, false)
    chessPiece(ctx, 112, 0, false, true)
    fountain(ctx, spec, 0, 0, 80)
    bench(ctx, -40, 0, 30)
    bench(ctx, 40, 0, 30)
    lampPost(ctx, spec, -150, 0, 64)
    lampPost(ctx, spec, 150, 0, 64)
    // a chess clock on a post
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-1, -58, 2, 20)
    box(ctx, -12, -70, 24, 12, PALETTE.wallDark, { side: 'none', ink: 1.5 })
    ctx.fillStyle = spec.lit ? PALETTE.windowWarm : PALETTE.glass
    ctx.fill(circle(-6, -64, 3.5))
    ctx.fill(circle(6, -64, 3.5))
    ink(ctx, rect(-12, -70, 24, 12), 1.5)
  },
}
