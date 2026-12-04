import { ink, PALETTE, rect, withAlpha } from '../style'
import {
  accentOf,
  backdropTrees,
  beacon,
  box,
  bulb,
  fence,
  foregroundBushes,
  glassWall,
  pulse,
  shadePath,
  slab,
  tank,
} from './parts'
import type { Building, BuildingSpec } from './types'

const WIDTH = 480
const HEIGHT = 220

/** A generator unit: a box with louvres and an exhaust pipe. */
function generator(ctx: CanvasRenderingContext2D, spec: BuildingSpec, x: number, groundY: number, w: number) {
  const h = 34
  box(ctx, x - w / 2, groundY - h, w, h, PALETTE.wallLight, { side: 'right', from: 0.6 })
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (let i = 1; i < 6; i++) {
    ctx.moveTo(x - w / 2 + 6, groundY - h + i * 5)
    ctx.lineTo(x - 4, groundY - h + i * 5)
  }
  ctx.stroke()
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x + w / 2 - 10, groundY - h - 14, 4, 14)
  beacon(ctx, spec, x + 6, groundY - h + 8, x * 0.1, 1.8)
  if (spec.lit) {
    ctx.fillStyle = withAlpha(PALETTE.windowCool, 0.6 + 0.3 * pulse(spec.time, 1.2, x))
    ctx.fillRect(x + 12, groundY - h + 6, 6, 3)
  }
}

export const datacenter: Building = {
  key: 'datacenter',
  width: WIDTH,
  height: HEIGHT,
  draw(ctx, spec) {
    backdropTrees(ctx, spec, WIDTH - 60, 0, 60)
    const accent = accentOf(spec)
    // cooling tower on the right: a hyperboloid with steam
    const tx = 200
    const tower = new Path2D()
    tower.moveTo(tx - 44, 0)
    tower.quadraticCurveTo(tx - 20, -90, tx - 30, -160)
    tower.lineTo(tx + 30, -160)
    tower.quadraticCurveTo(tx + 20, -90, tx + 44, 0)
    tower.closePath()
    shadePath(
      ctx,
      tower,
      PALETTE.concrete,
      { x: tx - 44, y: -160, w: 88, h: 160 },
      { side: 'right', from: 0.55 },
    )
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.4)
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let y = -140; y < -10; y += 20) {
      ctx.moveTo(tx - 40, y)
      ctx.lineTo(tx + 40, y)
    }
    ctx.stroke()
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(tx - 32, -162, 64, 3)
    if (spec.lit) {
      ctx.fillStyle = withAlpha(PALETTE.concreteLight, 0.28)
      for (let i = 0; i < 4; i++) {
        const t = (spec.time * 0.25 + i * 0.25) % 1
        ctx.beginPath()
        ctx.arc(tx + Math.sin(spec.time * 0.7 + i) * 6 - t * 14, -170 - t * 40, 8 + t * 12, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    beacon(ctx, spec, tx + 30, -166, 0.4, 2.2)
    // generators and tanks on the left
    generator(ctx, spec, -220, 0, 48)
    generator(ctx, spec, -166, 0, 48)
    tank(ctx, -236, -34, 22, 40, PALETTE.wallLight)
    tank(ctx, 112, 0, 30, 70, PALETTE.wallLight)
    tank(ctx, 146, 0, 24, 58, PALETTE.concreteLight)
    // the hall: a long windowless block with a louvred top band and a glass control room
    box(ctx, -140, -90, 230, 90, PALETTE.wall, { side: 'right', from: 0.66 })
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.5)
    ctx.lineWidth = 1.2
    ctx.beginPath()
    for (let y = -84; y < -60; y += 5) {
      ctx.moveTo(-134, y)
      ctx.lineTo(84, y)
    }
    ctx.stroke()
    // humming status lights along the façade
    for (let i = 0; i < 12; i++) {
      const lx = -128 + i * 19
      const color = i % 4 === 3 ? PALETTE.windowWarm : PALETTE.windowCool
      bulb(ctx, spec, lx, -50, color, i, 2)
    }
    ctx.fillStyle = accent
    ctx.fillRect(-140, -58, 230, 3)
    glassWall(ctx, spec, -60, -36, 80, 30, { rows: 1, cols: 4, warm: 1, pink: 0 })
    // rack silhouettes seen through the control room glass
    if (spec.lit) {
      ctx.fillStyle = PALETTE.ink
      for (let i = 0; i < 4; i++) ctx.fillRect(-52 + i * 19, -30, 10, 20)
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = withAlpha(PALETTE.windowCool, 0.5 + 0.5 * pulse(spec.time, 0.9, i))
        ctx.fillRect(-50 + i * 19, -26, 6, 1.5)
        ctx.fillStyle = withAlpha('#8bd36b', 0.5 + 0.5 * pulse(spec.time, 1.3, i + 2))
        ctx.fillRect(-50 + i * 19, -22, 6, 1.5)
      }
    }
    // door and the company badge
    box(ctx, 50, -30, 18, 30, PALETTE.wallDark, { side: 'none' })
    box(ctx, -130, -36, 44, 14, accent, { side: 'right', from: 0.7, alpha: 0.4 })
    ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
    ctx.fillRect(-124, -32, 28, 5)
    slab(ctx, -150, -100, 250, 10)
    // roof plant: HVAC units with fan rings
    for (const hx of [-110, -60, 10]) {
      box(ctx, hx, -116, 36, 16, PALETTE.wallLight, { side: 'right', from: 0.6, ink: 1.5 })
      ctx.strokeStyle = PALETTE.ink
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.ellipse(hx + 18, -116, 12, 3, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    // pipes between the tanks and the hall
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(90, -40)
    ctx.lineTo(112, -40)
    ctx.moveTo(90, -30)
    ctx.lineTo(146, -30)
    ctx.stroke()
    ink(ctx, rect(-140, -90, 230, 90), 2)
    // security fence along the front, open in the middle for the gate
    fence(ctx, -240, 0, 190, 26, 'chain')
    fence(ctx, 50, 0, 190, 26, 'chain')
    foregroundBushes(ctx, spec, WIDTH - 30)
  },
}
