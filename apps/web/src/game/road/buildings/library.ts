import { ink, PALETTE, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  bench,
  box,
  foregroundBushes,
  glassWall,
  hedge,
  lampPost,
  slab,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 460
const HEIGHT = 200

/** A stack of paper sheets, slightly fanned. */
function paperStack(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w: number,
  sheets: number,
): void {
  for (let i = 0; i < sheets; i++) {
    const off = (i % 3) * 2 - 2
    box(ctx, x - w / 2 + off, groundY - 4 - i * 4, w, 4, PALETTE.paper, {
      side: 'right',
      from: 0.7,
      alpha: 0.3,
      ink: 1,
    })
  }
}

/** Bookshelves seen through the glass: rows of thin coloured spines. */
function shelves(
  ctx: CanvasRenderingContext2D,
  spec: BuildingSpec,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (!spec.lit) return
  const rows = Math.floor(h / 14)
  const colors = [PALETTE.ink, PALETTE.purpleDeep, PALETTE.wood, PALETTE.ink, '#e0524f'] as const
  for (let r = 0; r < rows; r++) {
    const sy = y + 6 + r * 14
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(x, sy + 10, w, 1.5)
    for (let bx = x + 2; bx < x + w - 4; bx += 4) {
      const c = colors[Math.floor((bx * 7 + r * 13) % colors.length)] ?? PALETTE.ink
      ctx.fillStyle = withAlpha(c, 0.85)
      ctx.fillRect(bx, sy + 1 + ((bx * 3) % 3), 2.5, 9 - ((bx * 3) % 3))
    }
  }
}

export const library: Building = {
  key: 'library',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 40, 0, 68)
    const accent = accentOf(spec)
    // reading room: a wide glass-fronted block
    box(ctx, -200, -110, 400, 110, PALETTE.wallDark, { side: 'right', from: 0.7 })
    glassWall(ctx, spec, -194, -104, 388, 94, { rows: 2, cols: 16, warm: 1, pink: 0, furniture: false })
    shelves(ctx, spec, -190, -100, 120, 40)
    shelves(ctx, spec, 70, -100, 120, 40)
    // reading tables with lamps along the lower floor
    if (spec.lit) {
      ctx.fillStyle = PALETTE.ink
      for (let i = 0; i < 6; i++) {
        const tx = -150 + i * 60
        ctx.fillRect(tx - 14, -30, 28, 3)
        ctx.fillRect(tx - 10, -27, 3, 17)
        ctx.fillRect(tx + 7, -27, 3, 17)
        ctx.fillStyle = PALETTE.windowHot
        ctx.fillRect(tx - 4, -38, 8, 4)
        ctx.fillStyle = PALETTE.ink
        ctx.fillRect(tx - 0.8, -34, 1.6, 4)
      }
    }
    // clerestory on top
    box(ctx, -130, -150, 260, 40, PALETTE.wallDark, { side: 'right', from: 0.7 })
    glassWall(ctx, spec, -124, -144, 248, 30, {
      rows: 1,
      cols: 10,
      warm: 0.9,
      pink: 0.1,
      seed: 3,
      furniture: false,
    })
    slab(ctx, -150, -162, 300, 12)
    // the colonnade in front of the glass with a long slab
    slab(ctx, -230, -122, 460, 12)
    for (let i = 0; i < 9; i++) {
      const px = -200 + i * 50
      box(ctx, px - 5, -110, 10, 110, PALETTE.concreteLight, { side: 'right', from: 0.5, alpha: 0.6 })
    }
    // long banners hanging from the slab between pillars, in the accent colour
    for (const bx of [-175, -25, 125]) {
      box(ctx, bx - 12, -110, 24, 72, accent, { side: 'right', from: 0.65, alpha: 0.4 })
      ctx.fillStyle = withAlpha(PALETTE.paper, spec.lit ? 0.9 : 0.5)
      ctx.fillRect(bx - 6, -100, 12, 3)
      ctx.fillRect(bx - 6, -92, 8, 3)
      ctx.fillRect(bx - 6, -84, 12, 3)
      ctx.fillRect(bx - 6, -76, 10, 3)
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(bx - 14, -112, 28, 3)
    }
    // entrance doors in the middle bay
    ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
    ctx.fillRect(-18, -36, 36, 36)
    ink(ctx, rect(-18, -36, 36, 36), 2)
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(-1, -36, 2, 36)
    // stacked paper by the steps, benches and hedges
    paperStack(ctx, 214, 0, 26, 7)
    paperStack(ctx, 232, 0, 18, 4)
    bench(ctx, -110, 0, 30)
    bench(ctx, 110, 0, 30)
    hedge(ctx, -236, 0, 46, 14)
    hedge(ctx, 236, 0, 24, 12)
    lampPost(ctx, spec, -60, 0, 52)
    lampPost(ctx, spec, 60, 0, 52)
    foregroundBushes(ctx, spec, WIDTH)
  },
}
