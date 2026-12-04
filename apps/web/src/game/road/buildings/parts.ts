/**
 * Sub-drawers shared by every building: shaded boxes, window grids, glass walls, roof slabs,
 * awnings, lamp posts, vehicles, dishes, containers, fences, water and small props. Each one
 * follows the print rule from style.ts: flat fill, halftone on the side away from the light
 * (upper left), then a 2 px ink outline. Coordinates are world units; `groundY` is usually 0.
 */

import {
  bush,
  type Ctx,
  glowWindow,
  halftone,
  hatch,
  ink,
  PALETTE,
  poly,
  rect,
  rng,
  tree,
  withAlpha,
} from '../style'
import type { BuildingSpec } from './types'

export type Bounds = { x: number; y: number; w: number; h: number }

export type Shade = {
  /** Which part of the shape sits in shadow. Default `right`. */
  side?: 'right' | 'left' | 'bottom' | 'top' | 'all' | 'none'
  /** Where the shadow starts, as a fraction of the shape across the shaded axis. Default 0.5. */
  from?: number
  alpha?: number
  color?: string
  spacing?: number
  size?: number
  /** Outline width; `false` skips the outline. */
  ink?: number | false
}

/** The accent colour, greyed when the project is only planned. */
export function accentOf(spec: BuildingSpec): string {
  return spec.lit ? spec.accent : PALETTE.stone
}

/** Window flicker: never below 0.8, never strobing. */
export function flicker(time: number, i: number, k = 1.7): number {
  return 0.9 + 0.1 * Math.sin(time * k + i * 1.3)
}

/** A slow pulse in 0..1 for beacons and standby lights. */
export function pulse(time: number, period = 1.6, phase = 0): number {
  return 0.5 + 0.5 * Math.sin((time / period) * Math.PI * 2 + phase)
}

export function circle(x: number, y: number, r: number): Path2D {
  const p = new Path2D()
  p.arc(x, y, r, 0, Math.PI * 2)
  return p
}

export function ellipse(x: number, y: number, rx: number, ry: number): Path2D {
  const p = new Path2D()
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  return p
}

export function roundedRect(x: number, y: number, w: number, h: number, r: number): Path2D {
  const p = new Path2D()
  const rr = Math.min(r, w / 2, h / 2)
  p.moveTo(x + rr, y)
  p.arcTo(x + w, y, x + w, y + h, rr)
  p.arcTo(x + w, y + h, x, y + h, rr)
  p.arcTo(x, y + h, x, y, rr)
  p.arcTo(x, y, x + w, y, rr)
  p.closePath()
  return p
}

export function boundsOf(points: ReadonlyArray<readonly [number, number]>): Bounds {
  let x0 = Number.POSITIVE_INFINITY
  let y0 = Number.POSITIVE_INFINITY
  let x1 = Number.NEGATIVE_INFINITY
  let y1 = Number.NEGATIVE_INFINITY
  for (const [x, y] of points) {
    x0 = Math.min(x0, x)
    y0 = Math.min(y0, y)
    x1 = Math.max(x1, x)
    y1 = Math.max(y1, y)
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/** Flat fill, one-sided halftone shadow, ink outline: the base of every drawn shape. */
export function shadePath(ctx: Ctx, path: Path2D, color: string, b: Bounds, s: Shade = {}): void {
  ctx.fillStyle = color
  ctx.fill(path)
  const side = s.side ?? 'right'
  if (side !== 'none') {
    const f = s.from ?? 0.5
    ctx.save()
    ctx.clip(path)
    ctx.globalAlpha = s.alpha ?? 0.55
    ctx.fillStyle = halftone(ctx, s.color ?? PALETTE.ink, s.spacing ?? 6, s.size ?? 0.3)
    switch (side) {
      case 'right':
        ctx.fillRect(b.x + b.w * f, b.y - 2, b.w * (1 - f) + 2, b.h + 4)
        break
      case 'left':
        ctx.fillRect(b.x - 2, b.y - 2, b.w * f + 2, b.h + 4)
        break
      case 'bottom':
        ctx.fillRect(b.x - 2, b.y + b.h * f, b.w + 4, b.h * (1 - f) + 2)
        break
      case 'top':
        ctx.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h * f + 2)
        break
      default:
        ctx.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4)
    }
    ctx.restore()
  }
  if (s.ink !== false) ink(ctx, path, s.ink ?? 2)
}

export function box(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  s: Shade = {},
): void {
  shadePath(ctx, rect(x, y, w, h), color, { x, y, w, h }, s)
}

export function polyShaded(
  ctx: Ctx,
  points: ReadonlyArray<readonly [number, number]>,
  color: string,
  s: Shade = {},
): void {
  shadePath(ctx, poly(points), color, boundsOf(points), s)
}

export function circleShaded(ctx: Ctx, x: number, y: number, r: number, color: string, s: Shade = {}): void {
  shadePath(ctx, circle(x, y, r), color, { x: x - r, y: y - r, w: r * 2, h: r * 2 }, s)
}

/** Diagonal hatching over a rectangle, for roofs and the darkest recesses. */
export function hatchRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.5,
  spacing = 6,
): void {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = hatch(ctx, PALETTE.ink, spacing, 1.2)
  ctx.fillRect(x, y, w, h)
  ctx.restore()
}

/** A flat concrete roof slab; shaded underneath, with a light edge on top. */
export function slab(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h = 10,
  color: string = PALETTE.concrete,
): void {
  box(ctx, x, y, w, h, color, { side: 'bottom', from: 0.45 })
  ctx.fillStyle = PALETTE.concreteLight
  ctx.fillRect(x + 2, y + 1.5, w - 4, 2)
}

/** A thin plinth at the ground line under a building. */
export function plinth(
  ctx: Ctx,
  x: number,
  w: number,
  h = 6,
  groundY = 0,
  color: string = PALETTE.stone,
): void {
  box(ctx, x, groundY - h, w, h, color, { side: 'right', from: 0.6, ink: 2 })
}

export type WindowOpts = {
  /** Fraction of windows that glow pink. */
  pink?: number
  /** Fraction that glow cool blue. */
  cool?: number
  /** Fraction that are dark even when the building is lit. */
  off?: number
  /** Extra seed so two grids on one building differ. */
  seed?: number
  intensity?: number
}

/** A grid of warm windows, varied by seed; dark panes when unlit. */
export function windowGrid(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  cols: number,
  rows: number,
  cw: number,
  ch: number,
  gx: number,
  gy: number,
  o: WindowOpts = {},
): void {
  const r = rng(spec.seed + (o.seed ?? 0) * 7919)
  const pink = o.pink ?? 0.08
  const cool = pink + (o.cool ?? 0)
  const off = cool + (o.off ?? 0.14)
  let i = 0
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const roll = r()
      const hot = r() < 0.3
      const wx = x + col * (cw + gx)
      const wy = y + row * (ch + gy)
      let color: string = hot ? PALETTE.windowHot : PALETTE.windowWarm
      let on = true
      if (roll < pink) color = PALETTE.windowPink
      else if (roll < cool) color = PALETTE.windowCool
      else if (roll < off) on = false
      const intensity = spec.lit && on ? flicker(spec.time, i) * (o.intensity ?? 1) : 0
      glowWindow(ctx, wx, wy, cw, ch, color, intensity)
      i++
    }
  }
}

/** A single window; `on` lets a caller override the seed logic. */
export function windowAt(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string = PALETTE.windowWarm,
  on = true,
  i = 0,
): void {
  glowWindow(ctx, x, y, w, h, color, spec.lit && on ? flicker(spec.time, i) : 0)
}

export type GlassOpts = {
  cols?: number
  rows?: number
  /** Fraction of floors with the lights on. */
  warm?: number
  pink?: number
  seed?: number
  /** Draw small furniture silhouettes inside lit floors. */
  furniture?: boolean
}

/** A glass curtain wall with mullions; lit floors glow warm and show furniture silhouettes. */
export function glassWall(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  w: number,
  h: number,
  o: GlassOpts = {},
): void {
  const rows = o.rows ?? Math.max(1, Math.round(h / 26))
  const cols = o.cols ?? Math.max(1, Math.round(w / 22))
  const rh = h / rows
  const cwid = w / cols
  const base = rect(x, y, w, h)
  ctx.fillStyle = PALETTE.glass
  ctx.fill(base)
  const r = rng(spec.seed * 31 + (o.seed ?? 0) * 977)
  if (spec.lit) {
    for (let row = 0; row < rows; row++) {
      const roll = r()
      const pinkRoll = r()
      if (roll > (o.warm ?? 0.8)) continue
      const color = pinkRoll < (o.pink ?? 0.12) ? PALETTE.windowPink : PALETTE.windowWarm
      const ry = y + row * rh
      // halo over the whole floor, then the flat pane
      const g = ctx.createRadialGradient(x + w / 2, ry + rh / 2, 0, x + w / 2, ry + rh / 2, w * 0.8)
      g.addColorStop(0, withAlpha(color, 0.25))
      g.addColorStop(1, withAlpha(color, 0))
      ctx.fillStyle = g
      ctx.fillRect(x - w * 0.3, ry - rh, w * 1.6, rh * 3)
      ctx.globalAlpha = flicker(spec.time, row + (o.seed ?? 0))
      ctx.fillStyle = color
      ctx.fillRect(x, ry, w, rh)
      ctx.globalAlpha = 1
      if (o.furniture !== false) {
        ctx.fillStyle = PALETTE.ink
        const pieces = 1 + Math.floor(r() * 3)
        for (let k = 0; k < pieces; k++) {
          const fx = x + 6 + r() * (w - 24)
          const fw = 6 + r() * 12
          const fh = rh * (0.2 + r() * 0.3)
          ctx.fillRect(fx, ry + rh - fh - 2, fw, fh)
          if (r() < 0.4) ctx.fillRect(fx + fw / 2 - 1, ry + rh * 0.35, 2, rh * 0.25)
        }
      }
    }
  }
  // mullions
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (let c = 1; c < cols; c++) {
    ctx.moveTo(x + c * cwid, y)
    ctx.lineTo(x + c * cwid, y + h)
  }
  for (let row = 1; row < rows; row++) {
    ctx.moveTo(x, y + row * rh)
    ctx.lineTo(x + w, y + row * rh)
  }
  ctx.stroke()
  ink(ctx, base, 2)
}

/** A door with a warm fanlight above when lit. */
export function door(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  w = 16,
  h = 28,
  lit = true,
): void {
  box(ctx, x - w / 2, groundY - h, w, h, PALETTE.wallDark, { side: 'none' })
  if (spec.lit && lit) {
    glowWindow(ctx, x - w / 2 + 3, groundY - h + 4, w - 6, h * 0.45, PALETTE.windowHot, 0.9)
  } else {
    glowWindow(ctx, x - w / 2 + 3, groundY - h + 4, w - 6, h * 0.45, PALETTE.windowHot, 0)
  }
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x + w / 2 - 5, groundY - h * 0.5, 2, 2)
}

/** A striped awning with a scalloped hem. */
export function awning(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  depth: number,
  color: string,
  stripes = true,
): void {
  const p = new Path2D()
  p.moveTo(x, y)
  p.lineTo(x + w, y)
  p.lineTo(x + w + 4, y + depth)
  const scallops = Math.max(2, Math.round(w / 14))
  const sw = (w + 8) / scallops
  for (let i = scallops; i > 0; i--) {
    const sx = x - 4 + (i - 0.5) * sw
    p.arc(sx, y + depth, sw / 2, 0, Math.PI, false)
  }
  p.lineTo(x - 4, y + depth)
  p.closePath()
  ctx.fillStyle = color
  ctx.fill(p)
  if (stripes) {
    ctx.save()
    ctx.clip(p)
    ctx.fillStyle = PALETTE.paper
    const n = Math.round(w / 12)
    for (let i = 0; i < n; i += 2) {
      const sx = x + (i * w) / n
      ctx.fillRect(sx, y - 2, w / n, depth + sw)
    }
    ctx.globalAlpha = 0.4
    ctx.fillStyle = halftone(ctx, PALETTE.ink, 5, 0.28)
    ctx.fillRect(x + w * 0.5, y - 2, w, depth + sw)
    ctx.restore()
  }
  ink(ctx, p, 2)
}

/** A string of bulbs sagging between two points. */
export function stringLights(
  ctx: Ctx,
  spec: BuildingSpec,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  n = 8,
  sag = 14,
): void {
  const cx = (x1 + x2) / 2
  const cy = (y1 + y2) / 2 + sag * 2
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo(cx, cy, x2, y2)
  ctx.stroke()
  const colors = [PALETTE.windowWarm, PALETTE.windowPink, PALETTE.windowWarm, PALETTE.windowCool] as const
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2 + 3
    const color = colors[i % colors.length] ?? PALETTE.windowWarm
    bulb(ctx, spec, bx, by, color, i)
  }
}

/** A small glowing bulb. */
export function bulb(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  color: string,
  i = 0,
  r = 2.4,
): void {
  if (spec.lit) {
    const k = flicker(spec.time, i, 2.3)
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4)
    g.addColorStop(0, withAlpha(color, 0.45 * k))
    g.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8)
    ctx.fillStyle = color
  } else {
    ctx.fillStyle = PALETTE.glass
  }
  const c = circle(x, y, r)
  ctx.fill(c)
  ink(ctx, c, 0.9)
}

/** A lamp post; `double` hangs two lanterns from a crossbar. */
export function lampPost(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  h = 60,
  o: { double?: boolean; color?: string } = {},
): void {
  const top = groundY - h
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 2, top, 4, h)
  ctx.fillRect(x - 6, groundY - 6, 12, 6)
  const color = o.color ?? PALETTE.windowWarm
  if (o.double) {
    ctx.fillRect(x - 16, top, 32, 3)
    lantern(ctx, spec, x - 16, top + 3, color, 1)
    lantern(ctx, spec, x + 16, top + 3, color, 2)
  } else {
    lantern(ctx, spec, x, top - 2, color, 0)
  }
}

/** A hanging lantern head with its halo. */
export function lantern(ctx: Ctx, spec: BuildingSpec, x: number, y: number, color: string, i = 0): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 1, y, 2, 4)
  const w = 10
  const hh = 12
  const p = poly([
    [x - w / 2, y + 4],
    [x + w / 2, y + 4],
    [x + w / 2 - 2, y + 4 + hh],
    [x - w / 2 + 2, y + 4 + hh],
  ])
  if (spec.lit) {
    const k = flicker(spec.time, i)
    const g = ctx.createRadialGradient(x, y + 10, 0, x, y + 10, 34)
    g.addColorStop(0, withAlpha(color, 0.4 * k))
    g.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - 34, y - 24, 68, 68)
    ctx.fillStyle = color
  } else {
    ctx.fillStyle = PALETTE.glass
  }
  ctx.fill(p)
  ink(ctx, p, 1.5)
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - w / 2 - 1, y + 3, w + 2, 2)
}

export type CarKind = 'sedan' | 'van' | 'race' | 'pickup'

/** A side-on vehicle silhouette facing left; `len` is its length. */
export function car(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  len: number,
  color: string,
  kind: CarKind = 'sedan',
): void {
  const l = x - len / 2
  const r = x + len / 2
  const wheelR = len * (kind === 'race' ? 0.09 : 0.1)
  const bodyH = len * (kind === 'van' ? 0.22 : kind === 'race' ? 0.1 : 0.16)
  const by = groundY - wheelR - bodyH
  let body: ReadonlyArray<readonly [number, number]>
  switch (kind) {
    case 'van':
      body = [
        [l, groundY - wheelR],
        [l + len * 0.06, by - bodyH * 0.9],
        [r - len * 0.05, by - bodyH * 0.9],
        [r, by],
        [r, groundY - wheelR],
      ]
      break
    case 'race':
      body = [
        [l, groundY - wheelR],
        [l + len * 0.08, by - 2],
        [l + len * 0.3, by - 2],
        [l + len * 0.42, by - bodyH * 1.6],
        [l + len * 0.6, by - bodyH * 1.6],
        [r - len * 0.08, by - 3],
        [r, by - bodyH * 0.8],
        [r, groundY - wheelR],
      ]
      break
    case 'pickup':
      body = [
        [l, groundY - wheelR],
        [l + len * 0.06, by - 2],
        [l + len * 0.12, by - bodyH * 0.9],
        [l + len * 0.4, by - bodyH * 0.95],
        [l + len * 0.46, by],
        [r, by],
        [r, groundY - wheelR],
      ]
      break
    default:
      body = [
        [l, groundY - wheelR],
        [l + len * 0.04, by - 2],
        [l + len * 0.24, by - 3],
        [l + len * 0.36, by - bodyH * 0.9],
        [l + len * 0.66, by - bodyH * 0.9],
        [l + len * 0.8, by - 2],
        [r, by + 2],
        [r, groundY - wheelR],
      ]
  }
  polyShaded(ctx, body, color, { side: 'bottom', from: 0.55 })
  // windows
  if (kind === 'sedan') {
    const win = poly([
      [l + len * 0.28, by - 3],
      [l + len * 0.38, by - bodyH * 0.8],
      [l + len * 0.64, by - bodyH * 0.8],
      [l + len * 0.76, by - 3],
    ])
    ctx.fillStyle = PALETTE.glass
    ctx.fill(win)
    ink(ctx, win, 1.2)
  } else if (kind === 'van') {
    const win = rect(l + len * 0.08, by - bodyH * 0.75, len * 0.22, bodyH * 0.55)
    ctx.fillStyle = PALETTE.glass
    ctx.fill(win)
    ink(ctx, win, 1.2)
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.2
    ctx.strokeRect(l + len * 0.4, by - bodyH * 0.7, len * 0.5, bodyH * 1.2)
  } else if (kind === 'pickup') {
    const win = rect(l + len * 0.15, by - bodyH * 0.75, len * 0.2, bodyH * 0.55)
    ctx.fillStyle = PALETTE.glass
    ctx.fill(win)
    ink(ctx, win, 1.2)
  } else {
    const win = rect(l + len * 0.44, by - bodyH * 1.4, len * 0.14, bodyH * 0.9)
    ctx.fillStyle = PALETTE.glass
    ctx.fill(win)
    ink(ctx, win, 1.2)
    // rear wing
    box(ctx, r - len * 0.16, by - bodyH * 1.9, len * 0.16, 3, color, { side: 'none', ink: 1.5 })
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(r - len * 0.08, by - bodyH * 1.9, 2, bodyH * 1.1)
  }
  // wheels
  for (const wx of [l + len * 0.22, r - len * 0.2]) {
    const wheel = circle(wx, groundY - wheelR, wheelR)
    ctx.fillStyle = PALETTE.ink
    ctx.fill(wheel)
    ctx.fillStyle = PALETTE.concrete
    ctx.fill(circle(wx, groundY - wheelR, wheelR * 0.45))
  }
  // headlight
  if (spec.lit) {
    const hy = by + 2
    const g = ctx.createRadialGradient(l, hy, 0, l, hy, 16)
    g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.5))
    g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
    ctx.fillStyle = g
    ctx.fillRect(l - 16, hy - 16, 32, 32)
    ctx.fillStyle = PALETTE.windowWarm
    ctx.fillRect(l, hy - 2, 3, 4)
    ctx.fillStyle = '#ff6b6b'
    ctx.fillRect(r - 3, hy - 2, 3, 4)
  }
}

/** A satellite dish on a short mast, pointing up-left. */
export function dish(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  color: string = PALETTE.concrete,
  tilt = -0.6,
): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 2, y, 4, r * 0.9)
  ctx.fillRect(x - r * 0.3, y + r * 0.9 - 3, r * 0.6, 3)
  const p = new Path2D()
  p.ellipse(x, y, r, r * 0.45, tilt, Math.PI, Math.PI * 2)
  p.closePath()
  shadePath(ctx, p, color, { x: x - r, y: y - r, w: r * 2, h: r }, { side: 'left', from: 0.5 })
  // rim
  const rim = new Path2D()
  rim.ellipse(x, y, r, r * 0.45, tilt, 0, Math.PI * 2)
  ctx.save()
  ctx.clip(rim)
  ctx.fillStyle = PALETTE.concreteLight
  ctx.globalAlpha = 0.5
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.restore()
  ink(ctx, rim, 1.5)
  // feed arm
  const ax = x + Math.sin(tilt) * r * 0.9
  const ay = y - Math.cos(tilt) * r * 0.9
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(ax, ay)
  ctx.stroke()
  ctx.fillStyle = PALETTE.ink
  ctx.fill(circle(ax, ay, 2.2))
}

/** A shipping container with ribs and door bars on the right. */
export function container(ctx: Ctx, x: number, groundY: number, w: number, h: number, color: string): void {
  box(ctx, x, groundY - h, w, h, color, { side: 'right', from: 0.6 })
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1
  ctx.beginPath()
  const ribs = Math.floor(w / 9)
  for (let i = 1; i < ribs - 1; i++) {
    const rx = x + (i * w) / ribs
    ctx.moveTo(rx, groundY - h + 3)
    ctx.lineTo(rx, groundY - 3)
  }
  ctx.stroke()
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x + w - 10, groundY - h + 6, 2, h - 12)
  ctx.fillRect(x + w - 5, groundY - h + 6, 2, h - 12)
}

export type FenceKind = 'iron' | 'chain' | 'wood'

/** A fence along the ground. */
export function fence(
  ctx: Ctx,
  x: number,
  groundY: number,
  w: number,
  h: number,
  kind: FenceKind = 'iron',
): void {
  ctx.strokeStyle = PALETTE.ink
  ctx.fillStyle = PALETTE.ink
  const top = groundY - h
  if (kind === 'chain') {
    ctx.save()
    ctx.globalAlpha = 0.6
    ctx.fillStyle = hatch(ctx, PALETTE.concrete, 7, 1)
    ctx.fillRect(x, top, w, h)
    ctx.restore()
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(x, top, w, 2)
    const posts = Math.max(2, Math.round(w / 40))
    for (let i = 0; i <= posts; i++) {
      ctx.fillRect(x + (i * w) / posts - 1.5, top - 3, 3, h + 3)
    }
    return
  }
  if (kind === 'wood') {
    const posts = Math.max(2, Math.round(w / 12))
    for (let i = 0; i < posts; i++) {
      const px = x + (i * w) / posts
      box(ctx, px, top, w / posts - 3, h, PALETTE.wood, { side: 'right', from: 0.6, ink: 1.2 })
    }
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(x, top + h * 0.3, w, 2)
    ctx.fillRect(x, top + h * 0.7, w, 2)
    return
  }
  // iron
  ctx.lineWidth = 1.5
  ctx.beginPath()
  const bars = Math.max(2, Math.round(w / 8))
  for (let i = 0; i <= bars; i++) {
    const bx = x + (i * w) / bars
    ctx.moveTo(bx, top + 2)
    ctx.lineTo(bx, groundY)
  }
  ctx.stroke()
  ctx.fillRect(x, top + 4, w, 2)
  ctx.fillRect(x, groundY - 8, w, 2)
  const posts = Math.max(2, Math.round(w / 48))
  for (let i = 0; i <= posts; i++) {
    const px = x + (i * w) / posts
    ctx.fillRect(px - 2.5, top - 4, 5, h + 4)
    ctx.fill(circle(px, top - 6, 3))
  }
}

export type WaterLight = { x: number; color: string; w?: number }

/** Water with halftone ripples and vertical light reflections (the only gradient allowed besides halos). */
export function water(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  w: number,
  h: number,
  lights: ReadonlyArray<WaterLight> = [],
  outline = true,
): void {
  const p = rect(x, y, w, h)
  ctx.fillStyle = PALETTE.water
  ctx.fill(p)
  ctx.save()
  ctx.clip(p)
  ctx.globalAlpha = 0.5
  ctx.fillStyle = halftone(ctx, PALETTE.waterLight, 7, 0.26)
  ctx.fillRect(x, y, w, h)
  ctx.globalAlpha = 1
  for (const [i, light] of lights.entries()) {
    const lw = light.w ?? 10
    const strength = spec.lit ? 0.55 : 0.12
    const g = ctx.createLinearGradient(0, y, 0, y + h)
    g.addColorStop(0, withAlpha(light.color, strength))
    g.addColorStop(1, withAlpha(light.color, 0))
    ctx.fillStyle = g
    const rows = Math.floor(h / 5)
    for (let k = 0; k < rows; k++) {
      const wobble = Math.sin(spec.time * 1.5 + k * 0.9 + i) * (2 + k * 0.4)
      const width = lw * (1 + k * 0.12)
      ctx.fillRect(light.x - width / 2 + wobble, y + k * 5 + 1, width, 2.2)
    }
  }
  // ripple strokes
  ctx.strokeStyle = withAlpha(PALETTE.waterLight, 0.9)
  ctx.lineWidth = 1.2
  ctx.beginPath()
  const r = rng(spec.seed + 55)
  const n = Math.floor((w * h) / 900)
  for (let i = 0; i < n; i++) {
    const rx = x + r() * w
    const ry = y + 4 + r() * (h - 6)
    const len = 8 + r() * 16
    ctx.moveTo(rx, ry)
    ctx.lineTo(rx + len, ry)
  }
  ctx.stroke()
  ctx.restore()
  if (outline) ink(ctx, p, 2)
}

/** A tiered fountain with a basin; the water glows cool when lit. */
export function fountain(ctx: Ctx, spec: BuildingSpec, x: number, groundY: number, w = 70): void {
  const basinH = w * 0.2
  const by = groundY - basinH
  box(ctx, x - w / 2, by, w, basinH, PALETTE.stone, { side: 'right', from: 0.6 })
  water(
    ctx,
    spec,
    x - w / 2 + 4,
    by + 3,
    w - 8,
    basinH * 0.45,
    [{ x, color: PALETTE.windowCool, w: w * 0.3 }],
    false,
  )
  // pedestal and bowl
  const stemH = w * 0.28
  box(ctx, x - 4, by - stemH, 8, stemH + 2, PALETTE.stone, { side: 'right', from: 0.5, ink: 1.5 })
  const bowlY = by - stemH
  const bowl = new Path2D()
  bowl.moveTo(x - w * 0.22, bowlY - 6)
  bowl.quadraticCurveTo(x, bowlY + 10, x + w * 0.22, bowlY - 6)
  bowl.closePath()
  shadePath(
    ctx,
    bowl,
    PALETTE.concrete,
    { x: x - w * 0.22, y: bowlY - 6, w: w * 0.44, h: 16 },
    { side: 'right' },
  )
  box(ctx, x - 2.5, bowlY - 22, 5, 16, PALETTE.stone, { side: 'none', ink: 1.5 })
  // jets
  const jetColor = spec.lit ? PALETTE.windowCool : PALETTE.waterLight
  ctx.strokeStyle = withAlpha(jetColor, spec.lit ? 0.9 : 0.6)
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(spec.time * 2 + i) * 1.5
    ctx.moveTo(x, bowlY - 22)
    ctx.quadraticCurveTo(x + i * 9 + sway, bowlY - 44, x + i * 14 + sway, bowlY - 6)
  }
  ctx.stroke()
  if (spec.lit) {
    ctx.fillStyle = withAlpha(PALETTE.windowCool, 0.5)
    ctx.fill(circle(x, bowlY - 24, 3))
  }
}

/** A boulder with a jagged silhouette. */
export function rock(ctx: Ctx, x: number, groundY: number, w: number, seed = 1): void {
  const r = rng(seed)
  const h = w * (0.35 + r() * 0.25)
  const n = 5 + Math.floor(r() * 3)
  const pts: Array<readonly [number, number]> = [[x - w / 2, groundY]]
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const px = x - w / 2 + t * w
    const bump = Math.sin(t * Math.PI) * h * (0.7 + r() * 0.5)
    pts.push([px, groundY - bump])
  }
  pts.push([x + w / 2, groundY])
  polyShaded(ctx, pts, PALETTE.stone, { side: 'right', from: 0.5, alpha: 0.6 })
}

/** A waving flag on a pole; checkered flags use the paper colour. */
export function flag(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  h: number,
  color: string,
  o: { checkered?: boolean; poleH?: number; w?: number } = {},
): void {
  const poleH = o.poleH ?? h * 3
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 1.5, y - poleH, 3, poleH)
  ctx.fill(circle(x, y - poleH - 2, 3))
  const w = o.w ?? h * 1.6
  const wave = Math.sin(spec.time * 3 + x * 0.05) * h * 0.12
  const top = y - poleH + 2
  const pts = [
    [x + 1, top],
    [x + w, top + wave],
    [x + w, top + h + wave * 0.6],
    [x + 1, top + h],
  ] as const
  if (o.checkered) {
    const p = poly(pts)
    ctx.fillStyle = PALETTE.paper
    ctx.fill(p)
    ctx.save()
    ctx.clip(p)
    ctx.fillStyle = PALETTE.ink
    const n = 4
    const cw = w / n
    const ch = h / 3
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) {
        if ((i + j) % 2 === 0) ctx.fillRect(x + 1 + i * cw, top + j * ch + wave * (i / n), cw, ch)
      }
    }
    ctx.restore()
    ink(ctx, p, 1.5)
  } else {
    polyShaded(ctx, pts, color, { side: 'right', from: 0.6, ink: 1.5 })
  }
}

/** A billboard panel in the accent colour with abstract "text" bars. */
export function billboard(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { legs?: number; lights?: boolean } = {},
): void {
  const color = accentOf(spec)
  if (o.legs) {
    ctx.fillStyle = PALETTE.ink
    ctx.fillRect(x + w * 0.2 - 2, y + h, 4, o.legs)
    ctx.fillRect(x + w * 0.8 - 2, y + h, 4, o.legs)
  }
  box(ctx, x, y, w, h, color, { side: 'right', from: 0.7, alpha: 0.4 })
  // text bars
  ctx.fillStyle = spec.lit ? PALETTE.paper : PALETTE.concreteLight
  ctx.globalAlpha = spec.lit ? 0.95 : 0.6
  const r = rng(spec.seed + 991)
  const lines = 2
  for (let i = 0; i < lines; i++) {
    const lw = w * (0.35 + r() * 0.35)
    ctx.fillRect(x + w * 0.1, y + h * (0.28 + i * 0.3), lw, h * 0.14)
  }
  ctx.globalAlpha = 1
  if (o.lights !== false && spec.lit) {
    for (let i = 0; i < 3; i++) {
      const lx = x + w * (0.2 + i * 0.3)
      const g = ctx.createRadialGradient(lx, y - 2, 0, lx, y - 2, 22)
      g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.35))
      g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
      ctx.fillStyle = g
      ctx.fillRect(lx - 22, y - 24, 44, 44)
      ctx.fillStyle = PALETTE.ink
      ctx.fillRect(lx - 3, y - 6, 6, 4)
    }
  } else if (o.lights !== false) {
    ctx.fillStyle = PALETTE.ink
    for (let i = 0; i < 3; i++) ctx.fillRect(x + w * (0.2 + i * 0.3) - 3, y - 6, 6, 4)
  }
}

/** A small person silhouette; `suit` draws an astronaut. */
export function person(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  h = 28,
  color: string = PALETTE.ink,
  o: { suit?: boolean; hat?: boolean } = {},
): void {
  const headR = h * 0.14
  const bodyTop = groundY - h + headR * 2.2
  const bodyW = h * 0.34
  const body = poly([
    [x - bodyW / 2, bodyTop],
    [x + bodyW / 2, bodyTop],
    [x + bodyW / 2 + 1, groundY - h * 0.38],
    [x - bodyW / 2 - 1, groundY - h * 0.38],
  ])
  if (o.suit) {
    shadePath(ctx, body, PALETTE.paper, { x: x - bodyW / 2, y: bodyTop, w: bodyW, h: h * 0.5 }, { ink: 1.5 })
    const helmet = circle(x, groundY - h + headR * 1.1, headR * 1.2)
    shadePath(
      ctx,
      helmet,
      PALETTE.paper,
      { x: x - headR, y: groundY - h, w: headR * 2.4, h: headR * 2.4 },
      { ink: 1.5 },
    )
    ctx.fillStyle = spec.lit ? PALETTE.windowCool : PALETTE.glass
    ctx.fill(circle(x - headR * 0.2, groundY - h + headR * 1.1, headR * 0.7))
    // backpack
    box(ctx, x + bodyW / 2 - 1, bodyTop + 2, 5, h * 0.3, PALETTE.concrete, { ink: 1.2 })
  } else {
    ctx.fillStyle = color
    ctx.fill(body)
    ctx.fill(circle(x, groundY - h + headR, headR))
    if (o.hat) ctx.fillRect(x - headR * 1.4, groundY - h + headR * 0.6, headR * 2.8, 2)
  }
  // legs
  ctx.fillStyle = o.suit ? PALETTE.paper : color
  ctx.fillRect(x - bodyW / 2, groundY - h * 0.4, bodyW * 0.4, h * 0.4)
  ctx.fillRect(x + bodyW * 0.1, groundY - h * 0.4, bodyW * 0.4, h * 0.4)
  if (o.suit) {
    ctx.strokeStyle = PALETTE.ink
    ctx.lineWidth = 1.5
    ctx.strokeRect(x - bodyW / 2, groundY - h * 0.4, bodyW * 0.4, h * 0.4)
    ctx.strokeRect(x + bodyW * 0.1, groundY - h * 0.4, bodyW * 0.4, h * 0.4)
  }
}

/** A conifer silhouette. */
export function pine(ctx: Ctx, x: number, groundY: number, h: number, w = h * 0.45): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 2, groundY - h * 0.2, 4, h * 0.2)
  const p = new Path2D()
  const tiers = 3
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers
    const ty = groundY - h * 0.18 - h * 0.82 * t
    const tw = w * (1 - t * 0.55)
    const th = h * 0.42
    p.moveTo(x - tw / 2, ty)
    p.lineTo(x, ty - th)
    p.lineTo(x + tw / 2, ty)
    p.closePath()
  }
  shadePath(
    ctx,
    p,
    PALETTE.treeNear,
    { x: x - w / 2, y: groundY - h, w, h },
    { side: 'right', from: 0.55, alpha: 0.5, color: '#1f3a4a', spacing: 5 },
  )
}

/** A palm with inked fronds. */
export function palm(ctx: Ctx, x: number, groundY: number, h: number, lean = 0.15): void {
  const topX = x + lean * h
  const topY = groundY - h
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, groundY)
  ctx.quadraticCurveTo(x + lean * h * 0.2, groundY - h * 0.6, topX, topY)
  ctx.stroke()
  ctx.lineWidth = 3.5
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9
    const len = h * 0.42
    const ex = topX + Math.cos(a) * len
    const ey = topY + Math.sin(a) * len + len * 0.5
    ctx.beginPath()
    ctx.moveTo(topX, topY)
    ctx.quadraticCurveTo(topX + Math.cos(a) * len * 0.7, topY + Math.sin(a) * len * 0.5 - 6, ex, ey)
    ctx.stroke()
  }
  ctx.fillStyle = PALETTE.treeNear
  ctx.fill(circle(topX, topY + 2, 6))
  ink(ctx, circle(topX, topY + 2, 6), 1.5)
}

/** A trimmed hedge block. */
export function hedge(ctx: Ctx, x: number, groundY: number, w: number, h: number): void {
  shadePath(
    ctx,
    roundedRect(x, groundY - h, w, h, h * 0.45),
    PALETTE.grass,
    { x, y: groundY - h, w, h },
    {
      side: 'right',
      from: 0.55,
      color: '#1a2d3d',
      spacing: 5,
      alpha: 0.6,
    },
  )
}

/** A park bench. */
export function bench(ctx: Ctx, x: number, groundY: number, w = 30): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - w / 2 + 3, groundY - 10, 3, 10)
  ctx.fillRect(x + w / 2 - 6, groundY - 10, 3, 10)
  box(ctx, x - w / 2, groundY - 13, w, 4, PALETTE.woodLight, { side: 'none', ink: 1.5 })
  box(ctx, x - w / 2, groundY - 22, w, 4, PALETTE.woodLight, { side: 'none', ink: 1.5 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - w / 2 + 3, groundY - 20, 2, 8)
  ctx.fillRect(x + w / 2 - 5, groundY - 20, 2, 8)
}

/** A wooden crate. */
export function crate(ctx: Ctx, x: number, groundY: number, s = 14): void {
  box(ctx, x - s / 2, groundY - s, s, s, PALETTE.wood, { side: 'right', from: 0.6, ink: 1.5 })
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(x - s / 2, groundY - s)
  ctx.lineTo(x + s / 2, groundY)
  ctx.moveTo(x + s / 2, groundY - s)
  ctx.lineTo(x - s / 2, groundY)
  ctx.stroke()
}

/** A traffic cone. */
export function cone(ctx: Ctx, x: number, groundY: number, h = 12): void {
  const p = poly([
    [x - h * 0.3, groundY],
    [x - h * 0.12, groundY - h],
    [x + h * 0.12, groundY - h],
    [x + h * 0.3, groundY],
  ])
  ctx.fillStyle = '#ff8a3d'
  ctx.fill(p)
  ctx.fillStyle = PALETTE.paper
  ctx.fillRect(x - h * 0.22, groundY - h * 0.55, h * 0.44, h * 0.18)
  ink(ctx, p, 1.5)
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - h * 0.4, groundY - 2, h * 0.8, 2)
}

/** A chimney stack with drifting smoke. */
export function chimney(ctx: Ctx, spec: BuildingSpec, x: number, baseY: number, w: number, h: number): void {
  box(ctx, x - w / 2, baseY - h, w, h, PALETTE.wall, { side: 'right', from: 0.55 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - w / 2 - 2, baseY - h, w + 4, 4)
  ctx.fillRect(x - w / 2 - 1, baseY - h * 0.65, w + 2, 2)
  if (spec.lit) {
    ctx.fillStyle = withAlpha(PALETTE.concreteLight, 0.35)
    for (let i = 0; i < 4; i++) {
      const t = ((spec.time * 0.35 + i * 0.25) % 1) * 1
      const sy = baseY - h - 6 - t * 40
      const sx = x + Math.sin(spec.time * 0.8 + i) * 4 + t * 10
      ctx.fill(circle(sx, sy, 4 + t * 7))
    }
  }
}

/** A vertical tank or silo. */
export function tank(
  ctx: Ctx,
  x: number,
  groundY: number,
  w: number,
  h: number,
  color: string = PALETTE.concrete,
): void {
  const r = w / 2
  const p = new Path2D()
  p.moveTo(x - r, groundY)
  p.lineTo(x - r, groundY - h + r * 0.5)
  p.ellipse(x, groundY - h + r * 0.5, r, r * 0.5, 0, Math.PI, 0)
  p.lineTo(x + r, groundY)
  p.closePath()
  shadePath(ctx, p, color, { x: x - r, y: groundY - h, w, h }, { side: 'right', from: 0.55 })
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (let i = 1; i < 3; i++) {
    const ly = groundY - (h - r * 0.5) * (i / 3)
    ctx.moveTo(x - r, ly)
    ctx.lineTo(x + r, ly)
  }
  ctx.stroke()
}

/** A glowing crystal cluster in the accent colour. */
export function crystal(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  h: number,
  color: string,
): void {
  if (spec.lit) {
    const k = flicker(spec.time, Math.round(x), 1.1)
    const g = ctx.createRadialGradient(x, groundY - h * 0.5, 0, x, groundY - h * 0.5, h * 1.1)
    g.addColorStop(0, withAlpha(color, 0.45 * k))
    g.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - h * 1.1, groundY - h * 1.6, h * 2.2, h * 2.2)
  }
  const shards: Array<readonly [number, number, number]> = [
    [x, h, 0.28],
    [x - h * 0.26, h * 0.6, 0.22],
    [x + h * 0.24, h * 0.7, 0.2],
  ]
  for (const [sx, sh, sw] of shards) {
    const p = poly([
      [sx - sh * sw, groundY],
      [sx - sh * sw * 0.7, groundY - sh * 0.75],
      [sx, groundY - sh],
      [sx + sh * sw * 0.7, groundY - sh * 0.75],
      [sx + sh * sw, groundY],
    ])
    shadePath(
      ctx,
      p,
      color,
      { x: sx - sh * sw, y: groundY - sh, w: sh * sw * 2, h: sh },
      {
        side: 'right',
        from: 0.5,
        alpha: 0.45,
      },
    )
    ctx.fillStyle = withAlpha(PALETTE.paper, spec.lit ? 0.6 : 0.25)
    ctx.fillRect(sx - sh * sw * 0.5, groundY - sh * 0.78, sh * sw * 0.3, sh * 0.5)
  }
}

/** A small red beacon that pulses. */
export function beacon(ctx: Ctx, spec: BuildingSpec, x: number, y: number, phase = 0, r = 2.5): void {
  const red = '#ff5d5d'
  if (spec.lit) {
    const k = pulse(spec.time, 1.8, phase)
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5)
    g.addColorStop(0, withAlpha(red, 0.5 * k))
    g.addColorStop(1, withAlpha(red, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10)
    ctx.fillStyle = withAlpha(red, 0.4 + 0.6 * k)
  } else {
    ctx.fillStyle = PALETTE.glass
  }
  ctx.fill(circle(x, y, r))
  ink(ctx, circle(x, y, r), 0.9)
}

/** A paved square on the ground, with a chess-board option. */
export function paving(
  ctx: Ctx,
  x: number,
  groundY: number,
  w: number,
  depth: number,
  o: { checker?: boolean; cell?: number } = {},
): void {
  const y = groundY - depth
  const p = rect(x, y, w, depth)
  ctx.fillStyle = PALETTE.stone
  ctx.fill(p)
  if (o.checker) {
    const cell = o.cell ?? 10
    ctx.save()
    ctx.clip(p)
    ctx.fillStyle = PALETTE.paper
    ctx.globalAlpha = 0.85
    const cols = Math.ceil(w / cell)
    const rows = Math.ceil(depth / cell)
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if ((i + j) % 2 === 0) ctx.fillRect(x + i * cell, y + j * cell, cell, cell)
      }
    }
    ctx.restore()
  } else {
    ctx.save()
    ctx.clip(p)
    ctx.globalAlpha = 0.4
    ctx.fillStyle = halftone(ctx, PALETTE.ink, 6, 0.25)
    ctx.fillRect(x, y, w, depth)
    ctx.restore()
  }
  ink(ctx, p, 2)
}

/** A wooden cart with two wheels. */
export function cart(ctx: Ctx, spec: BuildingSpec, x: number, groundY: number, w = 44, cargo = true): void {
  const wheelR = 7
  const bedY = groundY - wheelR - 12
  if (cargo) {
    const r = rng(spec.seed + 17)
    for (let i = 0; i < 4; i++) {
      const cx = x - w * 0.3 + (i * w * 0.6) / 3
      const c = circle(cx, bedY - 4 - r() * 3, 5)
      ctx.fillStyle =
        [PALETTE.windowHot, PALETTE.purpleLight, PALETTE.windowWarm, '#ff6b6b'][i % 4] ?? PALETTE.wood
      ctx.fill(c)
      ink(ctx, c, 1.2)
    }
  }
  box(ctx, x - w / 2, bedY, w, 12, PALETTE.wood, { side: 'right', from: 0.6, ink: 1.5 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x + w / 2, bedY + 4, 16, 2.5)
  for (const wx of [x - w * 0.25, x + w * 0.25]) {
    const wheel = circle(wx, groundY - wheelR, wheelR)
    ctx.fillStyle = PALETTE.ink
    ctx.fill(wheel)
    ctx.fillStyle = PALETTE.woodLight
    ctx.fill(circle(wx, groundY - wheelR, wheelR * 0.5))
  }
}

/** A hanging paper lantern for fairs and markets. */
export function paperLantern(ctx: Ctx, spec: BuildingSpec, x: number, y: number, color: string, i = 0): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 0.8, y - 8, 1.6, 8)
  const p = ellipse(x, y + 7, 6, 7.5)
  if (spec.lit) {
    const k = flicker(spec.time, i)
    const g = ctx.createRadialGradient(x, y + 7, 0, x, y + 7, 26)
    g.addColorStop(0, withAlpha(color, 0.4 * k))
    g.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - 26, y - 19, 52, 52)
    ctx.fillStyle = color
  } else {
    ctx.fillStyle = PALETTE.glass
  }
  ctx.fill(p)
  ink(ctx, p, 1.2)
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 3, y - 1, 6, 2)
  ctx.fillRect(x - 3, y + 13.5, 6, 2)
}

/** A parasol over a terrace table. */
export function parasol(ctx: Ctx, x: number, groundY: number, color: string, w = 34, h = 36): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 1.2, groundY - h, 2.4, h)
  const p = new Path2D()
  p.moveTo(x - w / 2, groundY - h + 10)
  p.quadraticCurveTo(x, groundY - h - 8, x + w / 2, groundY - h + 10)
  const n = 4
  for (let i = n; i > 0; i--) {
    const sx = x - w / 2 + (i - 0.5) * (w / n)
    p.arc(sx, groundY - h + 10, w / n / 2, 0, Math.PI, false)
  }
  p.closePath()
  shadePath(ctx, p, color, { x: x - w / 2, y: groundY - h - 8, w, h: 22 }, { side: 'right', from: 0.55 })
  // table and chairs
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 9, groundY - 12, 18, 2)
  ctx.fillRect(x - 13, groundY - 9, 3, 9)
  ctx.fillRect(x + 10, groundY - 9, 3, 9)
}

/** A square market stall: counter, posts and a striped awning. */
export function stall(
  ctx: Ctx,
  spec: BuildingSpec,
  x: number,
  groundY: number,
  w: number,
  color: string,
  h = 56,
): void {
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - w / 2 + 2, groundY - h, 3, h)
  ctx.fillRect(x + w / 2 - 5, groundY - h, 3, h)
  box(ctx, x - w / 2, groundY - h * 0.42, w, h * 0.42, PALETTE.wood, { side: 'right', from: 0.6 })
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - w / 2 + 6, groundY - h * 0.32, w - 12, 1.5)
  awning(ctx, x - w / 2 - 2, groundY - h - 4, w + 4, 10, color)
  if (spec.lit) {
    const g = ctx.createRadialGradient(x, groundY - h * 0.6, 0, x, groundY - h * 0.6, w * 0.6)
    g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.22))
    g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - w, groundY - h * 1.2, w * 2, h * 1.2)
  }
}

/** Trees behind the building, one or two per side, inside ±(width/2 + 60). */
export function backdropTrees(ctx: Ctx, spec: BuildingSpec, width: number, groundY = 0, size = 70): void {
  const r = rng(spec.seed * 3 + 11)
  const edge = width / 2
  const left = -edge - 20 - r() * 30
  const right = edge + 20 + r() * 30
  tree(ctx, left, groundY, size * (0.85 + r() * 0.3), spec.seed + 1)
  tree(ctx, right, groundY, size * (0.85 + r() * 0.3), spec.seed + 2)
  if (r() < 0.5) tree(ctx, left + 40, groundY, size * 0.7, spec.seed + 3)
}

/** Low bushes and a rock in front of the building's sides. */
export function foregroundBushes(ctx: Ctx, spec: BuildingSpec, width: number, groundY = 0): void {
  const r = rng(spec.seed * 5 + 29)
  const edge = width / 2
  bush(ctx, -edge - 10 + r() * 20, groundY, 36 + r() * 20, spec.seed + 7)
  bush(ctx, edge + 10 - r() * 20, groundY, 36 + r() * 20, spec.seed + 8)
  if (r() < 0.6) rock(ctx, edge + 44 + r() * 10, groundY, 18 + r() * 10, spec.seed + 9)
}

/** Stars are drawn by the renderer; this re-exports helpers so buildings import from one place. */
export { bush, tree }
