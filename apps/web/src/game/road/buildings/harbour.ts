import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  accentOf,
  beacon,
  box,
  circle,
  container,
  crate,
  foregroundBushes,
  lampPost,
  palm,
  polyShaded,
  shadePath,
  water,
  windowAt,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 520
const HEIGHT = 240

/** A cargo ship facing right, leaving the dock. */
function ship(ctx: CanvasRenderingContext2D, spec: BuildingSpec, x: number, waterY: number): void {
  const accent = accentOf(spec)
  const l = x - 100
  const r = x + 100
  const deck = waterY - 36
  // hull
  const hull = [
    [l + 6, deck],
    [r, deck],
    [r - 14, waterY - 4],
    [l + 18, waterY - 4],
    [l, deck - 10],
  ] as const
  polyShaded(ctx, hull, PALETTE.wallDark, { side: 'bottom', from: 0.5 })
  ctx.fillStyle = accent
  ctx.fillRect(l + 10, deck - 6, r - l - 12, 6)
  ink(ctx, rect(l + 10, deck - 6, r - l - 12, 6), 1.5)
  // portholes
  for (let i = 0; i < 6; i++) {
    const px = l + 40 + i * 24
    ctx.fillStyle = spec.lit ? PALETTE.windowWarm : PALETTE.glass
    ctx.fill(circle(px, waterY - 20, 2.5))
    ink(ctx, circle(px, waterY - 20, 2.5), 1)
  }
  // containers on deck
  const colors = [
    accent,
    PALETTE.windowHot,
    PALETTE.wallLight,
    PALETTE.purpleLight,
    PALETTE.concrete,
  ] as const
  let cx = l + 22
  for (let i = 0; i < 5; i++) {
    const w = 28
    container(ctx, cx, deck - 6, w, 16, colors[i % colors.length] ?? PALETTE.concrete)
    if (i % 2 === 0)
      container(ctx, cx + 2, deck - 22, w - 4, 16, colors[(i + 2) % colors.length] ?? PALETTE.concrete)
    cx += w + 3
  }
  // bridge superstructure at the stern (right) with lit windows and a funnel
  box(ctx, r - 40, deck - 60, 36, 54, PALETTE.wallLight, { side: 'right', from: 0.6 })
  windowAt(ctx, spec, r - 36, deck - 56, 28, 10, PALETTE.windowWarm, true, 7)
  windowAt(ctx, spec, r - 34, deck - 40, 8, 8, PALETTE.windowWarm, true, 8)
  windowAt(ctx, spec, r - 18, deck - 40, 8, 8, PALETTE.windowWarm, false, 9)
  box(ctx, r - 32, deck - 76, 14, 16, '#e0524f', { side: 'right', from: 0.6 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(r - 33, deck - 78, 16, 3)
  ctx.fillRect(r - 10, deck - 80, 2, 20)
  beacon(ctx, spec, r - 9, deck - 82, 0.5, 2.2)
  if (spec.lit) {
    ctx.fillStyle = withAlpha(PALETTE.concreteLight, 0.3)
    for (let i = 0; i < 3; i++) {
      const t = (spec.time * 0.3 + i * 0.33) % 1
      ctx.fill(circle(r - 25 - t * 30, deck - 84 - t * 24, 4 + t * 7))
    }
  }
  // bow light
  beacon(ctx, spec, r - 3, deck - 4, 2.2, 2)
  // wake
  ctx.strokeStyle = withAlpha(PALETTE.paper, 0.5)
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(l + 14, waterY - 3)
  ctx.lineTo(l - 20 - Math.sin(spec.time) * 3, waterY - 1)
  ctx.moveTo(l + 20, waterY - 1)
  ctx.lineTo(l - 10, waterY + 2)
  ctx.stroke()
}

export const harbour: Building = {
  key: 'harbour',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    palm(ctx, -236, 0, 110, 0.12)
    palm(ctx, -200, 0, 84, -0.1)
    palm(ctx, 250, 0, 90, -0.14)
    const accent = accentOf(spec)
    // open water with the ship's lights and buoys reflected
    water(ctx, spec, -40, -20, 300, 20, [
      { x: 150, color: PALETTE.windowWarm, w: 20 },
      { x: 80, color: '#ff5d5d', w: 6 },
      { x: 220, color: '#ff5d5d', w: 6 },
    ])
    ship(ctx, spec, 140, -4)
    // buoys bobbing in front of the ship
    for (const [bx, phase] of [
      [80, 0],
      [220, 2],
    ] as const) {
      const bob = Math.sin(spec.time * 1.4 + phase) * 1.5
      const buoy = circle(bx, -8 + bob, 6)
      shadePath(ctx, buoy, '#e0524f', { x: bx - 6, y: -14 + bob, w: 12, h: 12 }, { side: 'right', ink: 1.5 })
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(bx - 1, -20 + bob, 2, 8)
      beacon(ctx, spec, bx, -22 + bob, phase, 2)
    }
    // the dock on the left: timber deck on posts
    for (let px = -250; px <= -60; px += 38) {
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(px - 2, -20, 4, 20)
    }
    box(ctx, -260, -24, 220, 8, PALETTE.wood, { side: 'right', from: 0.7 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.5)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = -252; x < -40; x += 8) {
      ctx.moveTo(x, -24)
      ctx.lineTo(x, -16)
    }
    ctx.stroke()
    // bollards and a rope
    for (const bx of [-240, -70]) {
      box(ctx, bx - 3, -32, 6, 8, PALETTE.ink, { side: 'none', ink: 1 })
    }
    ctx.strokeStyle = PALETTE.paper
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-70, -30)
    ctx.quadraticCurveTo(0, -10, 46, -40)
    ctx.stroke()
    // containers and crates on the dock
    container(ctx, -236, -24, 60, 26, accent)
    container(ctx, -232, -50, 52, 24, PALETTE.windowHot)
    container(ctx, -168, -24, 60, 26, PALETTE.wallLight)
    crate(ctx, -100, -24, 14)
    crate(ctx, -86, -24, 12)
    // a small crane
    const cx = -130
    ctx.fillStyle = PALETTE.wallLight
    ctx.fillRect(cx - 5, -110, 10, 86)
    ink(ctx, rect(cx - 5, -110, 10, 86), 2)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, -108)
    ctx.lineTo(cx + 90, -124)
    ctx.moveTo(cx, -108)
    ctx.lineTo(cx - 24, -118)
    ctx.stroke()
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(cx + 60, -119)
    ctx.lineTo(cx + 60, -70)
    ctx.stroke()
    ctx.fillStyle = PALETTE.ink
    ctx.fill(
      poly([
        [cx + 56, -70],
        [cx + 64, -70],
        [cx + 60, -62],
      ]),
    )
    box(ctx, cx - 16, -118, 20, 12, PALETTE.wallDark, { side: 'right', from: 0.6, ink: 1.5 })
    beacon(ctx, spec, cx + 90, -126, 1.1, 2)
    // harbour office at the back of the dock
    box(ctx, -60, -70, 70, 46, PALETTE.wallLight, { side: 'right', from: 0.6 })
    windowAt(ctx, spec, -52, -60, 18, 14, PALETTE.windowWarm, true, 1)
    windowAt(ctx, spec, -26, -60, 18, 14, PALETTE.windowWarm, true, 2)
    box(ctx, -66, -78, 82, 8, PALETTE.concrete, { side: 'bottom' })
    ctx.fillStyle = accent
    ctx.fillRect(-56, -34, 40, 6)
    ink(ctx, rect(-56, -34, 40, 6), 1.2)
    lampPost(ctx, spec, -200, -24, 50)
    lampPost(ctx, spec, -50, -24, 50)
    foregroundBushes(ctx, spec, WIDTH - 40)
  },
}
