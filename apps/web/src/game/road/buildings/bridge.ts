import { ink, PALETTE, poly, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  box,
  crystal,
  flag,
  foregroundBushes,
  polyShaded,
  rock,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 440
const HEIGHT = 300

/** A round stone tower with a conical roof and ringed courses. */
function roundTower(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  w: number,
  h: number,
  i: number,
) {
  box(ctx, x - w / 2, -h, w, h, PALETTE.stone, { side: 'right', from: 0.5, alpha: 0.6 })
  ctx.save()
  ctx.clip(
    poly([
      [x - w / 2, -h],
      [x + w / 2, -h],
      [x + w / 2, 0],
      [x - w / 2, 0],
    ]),
  )
  ctx.globalAlpha = 0.5
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x + w * 0.32, -h, w * 0.2, h)
  ctx.globalAlpha = 1
  ctx.strokeStyle = withAlpha(PALETTE.ink, 0.45)
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let y = -h + 16; y < -8; y += 16) {
    ctx.moveTo(x - w / 2, y)
    ctx.lineTo(x + w / 2, y)
  }
  ctx.stroke()
  ctx.restore()
  // corbelled ring under the roof
  box(ctx, x - w / 2 - 6, -h - 8, w + 12, 10, PALETTE.wallLight, { side: 'right', from: 0.55 })
  polyShaded(
    ctx,
    [
      [x - w / 2 - 8, -h - 8],
      [x, -h - w * 1.1],
      [x + w / 2 + 8, -h - 8],
    ],
    PALETTE.wallDark,
    { side: 'right', from: 0.5 },
  )
  windowAt(ctx, spec, x - 5, -h * 0.8, 10, 18, PALETTE.windowWarm, true, i)
  windowAt(ctx, spec, x - 5, -h * 0.5, 10, 18, i === 0 ? PALETTE.windowPink : PALETTE.windowWarm, true, i + 2)
  flag(ctx, spec, x, -h - w * 1.1 + 2, 10, accentOf(spec), { poleH: 24, w: 18 })
}

export const bridge: Building = {
  key: 'bridge',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 70)
    const accent = accentOf(spec)
    // the bridge deck between the towers, drawn first so the towers overlap its ends
    const deckY = -150
    const deck = new Path2D()
    deck.moveTo(-130, deckY)
    deck.lineTo(130, deckY)
    deck.lineTo(130, deckY + 14)
    deck.quadraticCurveTo(0, deckY + 54, -130, deckY + 14)
    deck.closePath()
    ctx.fillStyle = PALETTE.stone
    ctx.fill(deck)
    ctx.save()
    ctx.clip(deck)
    ctx.globalAlpha = 0.55
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-130, deckY + 10, 260, 50)
    ctx.restore()
    ink(ctx, deck, 2)
    // railing with posts
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = -120; x <= 120; x += 12) {
      ctx.moveTo(x, deckY)
      ctx.lineTo(x, deckY - 14)
    }
    ctx.moveTo(-130, deckY - 14)
    ctx.lineTo(130, deckY - 14)
    ctx.stroke()
    // crystals mounted along the deck, lit in the accent colour
    for (const cx of [-80, -27, 27, 80]) crystal(ctx, spec, cx, deckY - 14, 18, accent)
    // towers
    roundTower(ctx, spec, -150, 70, 220, 0)
    roundTower(ctx, spec, 150, 70, 220, 1)
    // gate in the left tower and a small door in the right
    const gate = new Path2D()
    gate.moveTo(-168, 0)
    gate.lineTo(-168, -30)
    gate.arc(-150, -30, 18, Math.PI, 0)
    gate.lineTo(-132, 0)
    gate.closePath()
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fill(gate)
    ink(ctx, gate, 2)
    box(ctx, 140, -26, 20, 26, PALETTE.wallDark, { side: 'none' })
    // crystal clusters at the tower feet, among rocks
    rock(ctx, -205, 0, 40, spec.seed + 3)
    rock(ctx, 206, 0, 44, spec.seed + 4)
    crystal(ctx, spec, -100, 0, 34, accent)
    crystal(ctx, spec, -196, 0, 24, accent)
    crystal(ctx, spec, 104, 0, 30, accent)
    crystal(ctx, spec, 200, 0, 22, accent)
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
