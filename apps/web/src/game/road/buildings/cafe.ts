import { ink, PALETTE, rect, withAlpha } from '../style'
import {
  accentOf,
  awning,
  backdropTrees,
  billboard,
  box,
  door,
  foregroundBushes,
  glassWall,
  parasol,
  paving,
  slab,
  stringLights,
  windowAt,
} from './parts'
import type { Building } from './types'

const WIDTH = 300
const HEIGHT = 200

export const cafe: Building = {
  key: 'cafe',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 20, 0, 70)
    const accent = accentOf(spec)
    // two-storey building
    box(ctx, -120, -130, 170, 130, PALETTE.wallLight, { side: 'right', from: 0.62 })
    // brick courses on the ground floor
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.3)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let y = -58; y < 0; y += 7) {
      ctx.moveTo(-118, y)
      ctx.lineTo(48, y)
    }
    ctx.stroke()
    // first floor: three windows with warm light, one pink
    windowAt(ctx, spec, -100, -112, 22, 28, PALETTE.windowWarm, true, 1)
    windowAt(ctx, spec, -46, -112, 22, 28, PALETTE.windowPink, true, 2)
    windowAt(ctx, spec, 8, -112, 22, 28, PALETTE.windowWarm, true, 3)
    for (const wx of [-100, -46, 8]) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(wx - 2, -84, 26, 2)
      ctx.fillRect(wx + 10, -112, 1.5, 28)
    }
    // ground floor: big shop window and door under a striped awning
    glassWall(ctx, spec, -108, -62, 100, 50, { rows: 1, cols: 4, warm: 1, pink: 0 })
    // counter and pendant lamps seen through the glass
    if (spec.lit) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(-100, -30, 84, 4)
      for (let i = 0; i < 3; i++) {
        const lx = -92 + i * 30
        ctx.fillRect(lx - 0.6, -62, 1.2, 10)
        ctx.fillStyle = PALETTE.windowHot
        ctx.fillRect(lx - 4, -52, 8, 4)
        ctx.fillStyle = PALETTE.ink
      }
    }
    door(ctx, spec, 22, 0, 20, 44)
    awning(ctx, -114, -70, 150, 14, accent)
    // sign over the awning
    billboard(ctx, spec, -70, -92, 70, 16, { lights: false })
    slab(ctx, -128, -140, 186, 10)
    // roof planter and a chimney pipe
    box(ctx, -110, -148, 40, 8, PALETTE.wallDark, { side: 'right', from: 0.6, ink: 1.5 })
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(30, -160, 6, 20)
    // terrace on the right
    paving(ctx, 50, 0, 110, 6)
    parasol(ctx, 82, -6, accent, 36, 40)
    parasol(ctx, 126, -6, PALETTE.windowHot, 34, 36)
    // string lights from the façade to a post
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(150, -70, 3, 70)
    stringLights(ctx, spec, 50, -92, 151, -70, 8, 10)
    // menu board by the door
    box(ctx, 44, -22, 10, 16, PALETTE.wallDark, { side: 'none', ink: 1.5 })
    ctx.fillStyle = withAlpha(PALETTE.paper, 0.8)
    ctx.fillRect(46, -19, 6, 1.5)
    ctx.fillRect(46, -15, 5, 1.5)
    ctx.fillRect(46, -11, 6, 1.5)
    ink(ctx, rect(44, -22, 10, 16), 1.2)
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
