/**
 * The print look shared by everything drawn on the road: a night palette, ink outlines and
 * halftone shading, like a screen-printed illustration. All drawing happens in world units
 * (1 unit = 1 CSS px at zoom 1); the renderer applies camera zoom and device pixel ratio.
 */

export const PALETTE = {
  ink: '#0b0c1a',
  skyTop: '#070a1f',
  skyHorizon: '#1b1f4d',
  skyGlow: '#4a2a6b',
  star: '#f6f1e3',
  mountainFar: '#141a3d',
  mountainNear: '#0f1532',
  treeFar: '#0c1230',
  treeNear: '#0a0f26',
  ground: '#17331f',
  groundLight: '#23482b',
  grass: '#2c5a34',
  road: '#1a1b26',
  roadEdge: '#2a2b3a',
  roadLine: '#e9d9a0',
  wall: '#2b2f4a',
  wallLight: '#3d4268',
  wallDark: '#1b1e36',
  concrete: '#7c7f94',
  concreteLight: '#a9abbd',
  stone: '#4b4f67',
  wood: '#6b4a2f',
  woodLight: '#8a6240',
  glass: '#1f2a4f',
  windowWarm: '#ffd27a',
  windowHot: '#ffb25c',
  windowPink: '#f2a7ff',
  windowCool: '#9fd8ff',
  purple: '#6c47ff',
  purpleDeep: '#4b2fb8',
  purpleLight: '#b79cff',
  white: '#f3efe6',
  paper: '#f3efe6',
  water: '#122a4a',
  waterLight: '#1d4a7a',
} as const

export type Ctx = CanvasRenderingContext2D

const patternCache = new Map<string, CanvasPattern>()

/**
 * A repeating halftone dot pattern. `spacing` is the dot grid pitch, `size` the dot
 * radius as a fraction of spacing (0..0.7). Dots are drawn in `color` on transparency, so
 * the pattern darkens or lightens whatever is below it depending on the colour.
 */
export function halftone(ctx: Ctx, color: string, spacing = 6, size = 0.3): CanvasPattern {
  const key = `${color}|${spacing}|${size}`
  const hit = patternCache.get(key)
  if (hit) return hit
  const tile = document.createElement('canvas')
  tile.width = spacing * 2
  tile.height = spacing * 2
  const c = tile.getContext('2d')
  if (!c) throw new Error('2d context')
  c.fillStyle = color
  const r = spacing * size
  for (const [x, y] of [
    [spacing * 0.5, spacing * 0.5],
    [spacing * 1.5, spacing * 1.5],
  ] as const) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  const p = ctx.createPattern(tile, 'repeat')
  if (!p) throw new Error('pattern')
  patternCache.set(key, p)
  return p
}

/** Diagonal hatching, for the darkest shadows and ink texture on roofs. */
export function hatch(ctx: Ctx, color: string, spacing = 6, width = 1.2): CanvasPattern {
  const key = `h|${color}|${spacing}|${width}`
  const hit = patternCache.get(key)
  if (hit) return hit
  const tile = document.createElement('canvas')
  tile.width = spacing
  tile.height = spacing
  const c = tile.getContext('2d')
  if (!c) throw new Error('2d context')
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.moveTo(-1, spacing + 1)
  c.lineTo(spacing + 1, -1)
  c.moveTo(-1, 1)
  c.lineTo(1, -1)
  c.moveTo(spacing - 1, spacing + 1)
  c.lineTo(spacing + 1, spacing - 1)
  c.stroke()
  const p = ctx.createPattern(tile, 'repeat')
  if (!p) throw new Error('pattern')
  patternCache.set(key, p)
  return p
}

/** Fill the current path with a flat colour, then overlay halftone shadow on it. */
export function fillShaded(
  ctx: Ctx,
  path: Path2D,
  color: string,
  shade: { color?: string; spacing?: number; size?: number; alpha?: number } = {},
): void {
  ctx.fillStyle = color
  ctx.fill(path)
  ctx.save()
  ctx.clip(path)
  ctx.globalAlpha = shade.alpha ?? 0.55
  ctx.fillStyle = halftone(ctx, shade.color ?? PALETTE.ink, shade.spacing ?? 6, shade.size ?? 0.3)
  ctx.fill(path)
  ctx.restore()
}

/** Ink outline. Line width is in world units; the renderer keeps it crisp at any zoom. */
export function ink(ctx: Ctx, path: Path2D, width = 2, color: string = PALETTE.ink): void {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke(path)
}

export function rect(x: number, y: number, w: number, h: number): Path2D {
  const p = new Path2D()
  p.rect(x, y, w, h)
  return p
}

export function poly(points: ReadonlyArray<readonly [number, number]>): Path2D {
  const p = new Path2D()
  points.forEach(([x, y], i) => {
    if (i === 0) p.moveTo(x, y)
    else p.lineTo(x, y)
  })
  p.closePath()
  return p
}

/** A warm window glow: soft halo behind, flat pane in front, thin ink frame. */
export function glowWindow(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string = PALETTE.windowWarm,
  intensity = 1,
): void {
  if (intensity > 0.05) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h))
    g.addColorStop(0, withAlpha(color, 0.35 * intensity))
    g.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - w, y - h, w * 3, h * 3)
  }
  ctx.fillStyle = intensity > 0.05 ? color : PALETTE.glass
  ctx.fillRect(x, y, w, h)
  ctx.lineWidth = 1.2
  ctx.strokeStyle = PALETTE.ink
  ctx.strokeRect(x, y, w, h)
}

export function withAlpha(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return `rgba(${r},${g},${b},${alpha})`
}

/** Deterministic pseudo-random numbers per building, so every visit draws the same scene. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** A round inked tree, the kind that frames every building in the reference. */
export function tree(ctx: Ctx, x: number, groundY: number, size: number, seed = 1): void {
  const r = rng(seed)
  const trunkH = size * 0.5
  const trunk = rect(x - size * 0.06, groundY - trunkH, size * 0.12, trunkH)
  ctx.fillStyle = PALETTE.ink
  ctx.fill(trunk)
  const crown = new Path2D()
  const cy = groundY - trunkH - size * 0.32
  const blobs = 5 + Math.floor(r() * 3)
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2
    const d = size * (0.18 + r() * 0.12)
    crown.moveTo(x + Math.cos(a) * d + size * 0.22, cy + Math.sin(a) * d * 0.8)
    crown.arc(x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, size * (0.2 + r() * 0.08), 0, Math.PI * 2)
  }
  crown.moveTo(x + size * 0.3, cy)
  crown.arc(x, cy, size * 0.3, 0, Math.PI * 2)
  fillShaded(ctx, crown, PALETTE.treeNear, { color: '#1f3a4a', spacing: 5, size: 0.28, alpha: 0.5 })
  ink(ctx, crown, 2)
}

/** A low inked bush/rock cluster for foregrounds. */
export function bush(ctx: Ctx, x: number, groundY: number, w: number, seed = 1): void {
  const r = rng(seed)
  const p = new Path2D()
  const n = 3 + Math.floor(r() * 3)
  for (let i = 0; i < n; i++) {
    const bx = x - w / 2 + (w * (i + 0.5)) / n
    const br = w / n / 1.4 + r() * (w / n) * 0.3
    p.moveTo(bx + br, groundY)
    p.arc(bx, groundY - br * 0.5, br, 0, Math.PI * 2)
  }
  fillShaded(ctx, p, PALETTE.treeFar, { color: '#1a2d3d', spacing: 5, size: 0.3, alpha: 0.5 })
  ink(ctx, p, 2)
}
