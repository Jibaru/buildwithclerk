import type { Ctx } from './style'
import { PALETTE, withAlpha } from './style'
import { LANE_Y } from './world'

export type VanSprites = {
  body: HTMLImageElement
  wheel: HTMLImageElement
  meta: VanMeta
}

export type VanMeta = {
  scale: number
  body: { width: number; height: number }
  wheel: { size: number; radius: number }
  wheels: Array<{ x: number; y: number }>
  groundY: number
}

/** Drawn width of the van in world units; the sprite is scaled to this. */
export const VAN_LENGTH = 250

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`failed to load ${src}`))
    img.src = src
  })
}

export async function loadVanSprites(onProgress: (ratio: number) => void): Promise<VanSprites> {
  let done = 0
  const tick = () => onProgress(++done / 3)
  const [meta, body, wheel] = await Promise.all([
    fetch('/sprites/van.json')
      .then((r) => r.json() as Promise<VanMeta>)
      .then((m) => {
        tick()
        return m
      }),
    loadImage('/sprites/van-body.png').then((i) => {
      tick()
      return i
    }),
    loadImage('/sprites/van-wheel.png').then((i) => {
      tick()
      return i
    }),
  ])
  return { meta, body, wheel }
}

/** Arcade 1D car: accelerate, coast, brake, turn around. Units per second. */
export class Van {
  x = 0
  speed = 0
  /** +1 faces right, -1 faces left. Only flips once the van has (almost) stopped. */
  facing: 1 | -1 = 1
  wheelAngle = 0
  braking = false
  readonly accel = 520
  readonly brake = 900
  readonly drag = 1.1
  readonly maxSpeed = 560

  update(dt: number, input: number, brake: boolean): void {
    this.braking =
      brake || (input !== 0 && Math.sign(input) !== Math.sign(this.speed) && Math.abs(this.speed) > 10)
    if (brake) {
      this.speed = approach(this.speed, 0, this.brake * dt)
    } else if (input !== 0) {
      if (Math.sign(input) !== Math.sign(this.speed) && Math.abs(this.speed) > 10) {
        this.speed = approach(this.speed, 0, this.brake * dt)
      } else {
        this.speed += input * this.accel * dt
      }
    } else {
      this.speed = approach(this.speed, 0, (this.drag * Math.abs(this.speed) + 60) * dt)
    }
    this.speed = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.speed))
    if (Math.abs(this.speed) > 4) this.facing = this.speed > 0 ? 1 : -1
    this.x += this.speed * dt
    this.wheelAngle += (this.speed * dt) / 22
  }
}

function approach(v: number, target: number, step: number): number {
  if (v < target) return Math.min(v + step, target)
  return Math.max(v - step, target)
}

/**
 * Draw the van at world x on the lane, facing its direction, wheels spinning, headlights on.
 * The context must already be in world space.
 */
export function drawVan(ctx: Ctx, s: VanSprites, van: Van, time: number): void {
  const k = VAN_LENGTH / s.meta.body.width
  const bodyW = VAN_LENGTH
  const bodyH = s.meta.body.height * k
  const bob = Math.sin(time * 9) * Math.min(1, Math.abs(van.speed) / 200) * 1.2
  const groundOffset = s.meta.groundY * k
  ctx.save()
  ctx.translate(van.x, LANE_Y + bob)
  ctx.scale(van.facing, 1)

  // Shadow on the road.
  ctx.fillStyle = withAlpha(PALETTE.ink, 0.45)
  ctx.beginPath()
  ctx.ellipse(0, 4, bodyW * 0.5, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  // Headlight cone and tail glow.
  const front = bodyW / 2
  const lampY = -bodyH * 0.42
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const cone = ctx.createLinearGradient(front, 0, front + 360, 0)
  cone.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.32))
  cone.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
  ctx.fillStyle = cone
  ctx.beginPath()
  ctx.moveTo(front - 6, lampY - 10)
  ctx.lineTo(front + 360, lampY - 70)
  ctx.lineTo(front + 360, 30)
  ctx.lineTo(front - 6, lampY + 12)
  ctx.closePath()
  ctx.fill()
  const tail = ctx.createRadialGradient(-front, lampY, 0, -front, lampY, 60)
  tail.addColorStop(0, withAlpha('#ff3b4a', van.braking ? 0.55 : 0.22))
  tail.addColorStop(1, withAlpha('#ff3b4a', 0))
  ctx.fillStyle = tail
  ctx.fillRect(-front - 60, lampY - 60, 120, 120)
  ctx.restore()

  // Body, anchored so the ground line of the sprite sits on the lane.
  ctx.drawImage(s.body, -bodyW / 2, -groundOffset, bodyW, bodyH)

  // Wheels.
  const wheelSize = s.meta.wheel.size * k
  for (const w of s.meta.wheels) {
    const wx = -bodyW / 2 + w.x * k
    const wy = -groundOffset + w.y * k
    ctx.save()
    ctx.translate(wx, wy)
    ctx.rotate(van.wheelAngle * van.facing)
    ctx.drawImage(s.wheel, -wheelSize / 2, -wheelSize / 2, wheelSize, wheelSize)
    ctx.restore()
  }
  ctx.restore()
}
