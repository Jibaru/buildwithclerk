import { ink, PALETTE, rect, withAlpha } from '../style'
import { accentOf, backdropTrees, box, bulb, fountain, hedge, lampPost, paving, slab, tree } from './parts'
import type { Building } from './types'

const WIDTH = 380
const HEIGHT = 170

/** A fluted pillar with a simple capital. */
function pillar(ctx: CanvasRenderingContext2D, x: number, groundY: number, h: number, w = 14): void {
  box(ctx, x - w / 2, groundY - h, w, h, PALETTE.concreteLight, { side: 'right', from: 0.55, alpha: 0.6 })
  ctx.strokeStyle = withAlpha(PALETTE.ink, 0.4)
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 1; i < 3; i++) {
    ctx.moveTo(x - w / 2 + (i * w) / 3, groundY - h + 6)
    ctx.lineTo(x - w / 2 + (i * w) / 3, groundY - 6)
  }
  ctx.stroke()
  box(ctx, x - w / 2 - 3, groundY - h - 6, w + 6, 6, PALETTE.concreteLight, {
    side: 'right',
    from: 0.6,
    ink: 1.5,
  })
  box(ctx, x - w / 2 - 2, groundY - 5, w + 4, 5, PALETTE.concreteLight, {
    side: 'right',
    from: 0.6,
    ink: 1.5,
  })
}

export const colonnade: Building = {
  key: 'colonnade',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 78)
    tree(ctx, -40, 0, 96, spec.seed + 31)
    tree(ctx, 60, 0, 88, spec.seed + 32)
    const accent = accentOf(spec)
    // plinth and the ring of pillars behind the fountain
    paving(ctx, -176, 0, 352, 8)
    const top = -112
    const pillarXs = [-154, -110, -66, -22, 22, 66, 110, 154]
    for (const px of pillarXs) pillar(ctx, px, -8, -top - 8 - 12)
    // entablature with a shallow accent frieze
    slab(ctx, -176, top - 8, 352, 10)
    ctx.fillStyle = accent
    ctx.fillRect(-170, top + 2, 340, 6)
    ink(ctx, rect(-170, top + 2, 340, 6), 1.2)
    ctx.fillStyle = withAlpha(PALETTE.paper, spec.lit ? 0.8 : 0.4)
    for (let x = -160; x < 170; x += 20) ctx.fillRect(x, top + 4, 8, 2)
    // bulbs strung between the pillars
    for (let i = 0; i < pillarXs.length - 1; i++) {
      const a = pillarXs[i]
      const b = pillarXs[i + 1]
      if (a === undefined || b === undefined) continue
      ctx.strokeStyle = PALETTE.ink
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(a + 8, top + 10)
      ctx.quadraticCurveTo((a + b) / 2, top + 28, b - 8, top + 10)
      ctx.stroke()
      bulb(ctx, spec, (a + b) / 2, top + 20, i % 3 === 1 ? PALETTE.windowPink : PALETTE.windowWarm, i, 2.6)
    }
    // hedges behind the outer bays, fountain in the middle
    hedge(ctx, -150, -8, 70, 16)
    hedge(ctx, 80, -8, 70, 16)
    hedge(ctx, -60, -8, 32, 12)
    hedge(ctx, 28, -8, 32, 12)
    fountain(ctx, spec, 0, -8, 84)
    // stone urns on the end pillars' line
    for (const ux of [-176, 172]) {
      box(ctx, ux - 6, -22, 12, 14, PALETTE.stone, { side: 'right', from: 0.6, ink: 1.5 })
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(ux - 8, -24, 16, 2)
    }
    lampPost(ctx, spec, -196, 0, 60)
    lampPost(ctx, spec, 196, 0, 60)
  },
}
