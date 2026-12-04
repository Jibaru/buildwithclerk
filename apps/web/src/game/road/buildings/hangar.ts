import { ink, PALETTE, poly, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  box,
  crystal,
  dish,
  foregroundBushes,
  glassWall,
  person,
  rock,
  shadePath,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 460
const HEIGHT = 240

/** A hovering speeder: a lozenge body with fins and an engine glow, bobbing with time. */
function speeder(ctx: CanvasRenderingContext2D, spec: BuildingSpec, x: number, groundY: number): void {
  const bob = Math.sin(spec.time * 1.8) * 2
  const y = groundY - 18 + bob
  const accent = accentOf(spec)
  if (spec.lit) {
    const g = ctx.createRadialGradient(x, groundY - 2, 0, x, groundY - 2, 40)
    g.addColorStop(0, withAlpha(PALETTE.windowCool, 0.35))
    g.addColorStop(1, withAlpha(PALETTE.windowCool, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - 40, groundY - 30, 80, 40)
  }
  const body = new Path2D()
  body.moveTo(x - 36, y)
  body.quadraticCurveTo(x - 20, y - 14, x + 10, y - 14)
  body.lineTo(x + 34, y - 8)
  body.lineTo(x + 36, y + 2)
  body.quadraticCurveTo(x, y + 8, x - 36, y)
  body.closePath()
  shadePath(ctx, body, accent, { x: x - 36, y: y - 14, w: 72, h: 22 }, { side: 'bottom', from: 0.5 })
  // canopy
  const canopy = new Path2D()
  canopy.moveTo(x - 14, y - 12)
  canopy.quadraticCurveTo(x - 4, y - 24, x + 10, y - 13)
  canopy.closePath()
  ctx.fillStyle = spec.lit ? PALETTE.windowCool : PALETTE.glass
  ctx.fill(canopy)
  ink(ctx, canopy, 1.5)
  // fin and engine
  box(ctx, x + 22, y - 18, 6, 10, PALETTE.paper, { side: 'none', ink: 1.5 })
  ctx.fillStyle = spec.lit ? PALETTE.windowHot : PALETTE.glass
  ctx.fillRect(x + 32, y - 6, 5, 7)
  ink(ctx, rect(x + 32, y - 6, 5, 7), 1.2)
}

export const hangar: Building = {
  key: 'hangar',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 80, 0, 58)
    const accent = accentOf(spec)
    // the big dish on a tower to the right
    box(ctx, 124, -60, 22, 60, PALETTE.concrete, { side: 'right', from: 0.6 })
    dish(ctx, 135, -118, 56, PALETTE.concreteLight, -0.5)
    beacon(ctx, spec, 135 + Math.sin(-0.5) * 50, -118 - Math.cos(-0.5) * 50 - 4, 1.2, 2.2)
    // hangar: a wide arched shell with a sloped glass front face
    const x0 = -200
    const x1 = 70
    const top = -130
    const shell = new Path2D()
    shell.moveTo(x0, 0)
    shell.lineTo(x0, -60)
    shell.quadraticCurveTo(x0 + 10, top, x0 + 80, top)
    shell.lineTo(x1 - 50, top)
    shell.quadraticCurveTo(x1, top, x1, -60)
    shell.lineTo(x1, 0)
    shell.closePath()
    shadePath(
      ctx,
      shell,
      PALETTE.wallLight,
      { x: x0, y: top, w: x1 - x0, h: -top },
      { side: 'right', from: 0.6 },
    )
    // panel seams
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.45)
    ctx.lineWidth = 1.2
    ctx.beginPath()
    for (let x = x0 + 40; x < x1 - 20; x += 40) {
      ctx.moveTo(x, top + 2)
      ctx.lineTo(x, -4)
    }
    ctx.moveTo(x0 + 6, -60)
    ctx.lineTo(x1 - 6, -60)
    ctx.stroke()
    // accent stripe following the shell
    ctx.fillStyle = accent
    ctx.fillRect(x0 + 10, -72, x1 - x0 - 20, 6)
    ink(ctx, rect(x0 + 10, -72, x1 - x0 - 20, 6), 1.2)
    // the big door, open: a lit bay with a second speeder parked inside
    const dx = -70
    const dw = 110
    const dh = 92
    ctx.fillStyle = spec.lit ? PALETTE.windowWarm : PALETTE.glass
    ctx.fillRect(dx - dw / 2, -dh, dw, dh)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.windowWarm, 0.22)
      ctx.fill(
        poly([
          [dx - dw / 2, 0],
          [dx + dw / 2, 0],
          [dx + dw / 2 + 30, 0],
          [dx - dw / 2 - 30, 0],
          [dx - dw / 2, -dh],
        ]),
      )
      // interior: gantry, cables and a parked craft silhouette
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(dx - dw / 2 + 6, -dh + 14, dw - 12, 3)
      for (let i = 0; i < 4; i++) ctx.fillRect(dx - dw / 2 + 14 + i * 26, -dh + 17, 2, 10 + (i % 2) * 8)
      ctx.fillRect(dx - 30, -22, 60, 8)
      ctx.fillRect(dx - 12, -34, 24, 12)
      ctx.fillRect(dx - 40, -6, 8, 6)
      ctx.fillRect(dx + 32, -6, 8, 6)
    }
    // door leaves rolled to the sides
    box(ctx, dx - dw / 2 - 10, -dh - 6, 12, dh + 6, PALETTE.wallDark, { side: 'none' })
    box(ctx, dx + dw / 2 - 2, -dh - 6, 12, dh + 6, PALETTE.wallDark, { side: 'none' })
    ink(ctx, rect(dx - dw / 2, -dh, dw, dh), 2)
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(dx - dw / 2 - 12, -dh - 10, dw + 24, 4)
    // control room glass on the right of the shell
    glassWall(ctx, spec, 10, -56, 50, 26, { rows: 1, cols: 3, warm: 1, pink: 0.5 })
    beacon(ctx, spec, x0 + 80, top - 6, 0, 2.5)
    beacon(ctx, spec, x1 - 50, top - 6, 1.6, 2.5)
    // landing pad with the hovering speeder, the astronaut and crystals
    box(ctx, -290, -5, 80, 5, PALETTE.stone, { side: 'right', from: 0.7, ink: 1.5 })
    speeder(ctx, spec, -250, -5)
    person(ctx, spec, 92, 0, 32, PALETTE.paper, { suit: true })
    rock(ctx, 190, 0, 50, spec.seed + 3)
    rock(ctx, 225, 0, 30, spec.seed + 4)
    crystal(ctx, spec, 176, 0, 40, PALETTE.windowCool)
    crystal(ctx, spec, 214, 0, 26, accent)
    foregroundBushes(ctx, spec, WIDTH - 60)
  },
}
