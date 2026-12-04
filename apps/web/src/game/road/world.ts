import type { Project } from '@buildwithclerk/registry'
import { type Building, buildingFor } from './buildings'
import { PLACE_ARCHETYPE } from './places'
import { bush, type Ctx, halftone, hashString, ink, PALETTE, rect, rng, tree, withAlpha } from './style'

/** Distance between two neighbouring places along the road, in world units. */
export const SPACING = 1040
/** The ground line buildings stand on. The road is a band just below it. */
export const GROUND_Y = 0
export const ROAD_TOP = 26
export const ROAD_BOTTOM = 150
/** Where the van's wheels touch: a lane in the lower half of the road. */
export const LANE_Y = 118
/** How close (in units) the van must park to a place to enter it. */
export const NEAR = 90

export type Stop = {
  slug: string
  title: string
  status: Project['status']
  /** World x of the building centre and of the pad in front of it. */
  x: number
  building: Building
  seed: number
}

export type World = {
  stops: Stop[]
  /** Loop length. Positions wrap modulo this. */
  length: number
}

export function buildWorld(projects: Project[]): World {
  const stops = projects.map((p, i) => ({
    slug: p.slug,
    title: p.title,
    status: p.status,
    x: i * SPACING + SPACING / 2,
    building: buildingFor(PLACE_ARCHETYPE[p.slug] ?? 'office'),
    seed: hashString(p.slug),
  }))
  return { stops, length: projects.length * SPACING }
}

/** Signed shortest distance from `from` to `to` around the loop, in (-L/2, L/2]. */
export function wrapDelta(from: number, to: number, length: number): number {
  let d = (to - from) % length
  if (d > length / 2) d -= length
  if (d <= -length / 2) d += length
  return d
}

export function wrap(x: number, length: number): number {
  return ((x % length) + length) % length
}

// ---------------------------------------------------------------------------------------
// Backdrop layers. Everything below is drawn in screen space from a camera; each layer
// samples a deterministic function of world x so the world is infinite and seamless.
// ---------------------------------------------------------------------------------------

export type View = {
  /** Camera centre in world units. */
  camX: number
  camY: number
  zoom: number
  /** Viewport size in CSS px. */
  w: number
  h: number
}

export function toScreenX(view: View, worldX: number): number {
  return view.w / 2 + (worldX - view.camX) * view.zoom
}
export function toScreenY(view: View, worldY: number): number {
  return view.h / 2 + (worldY - view.camY) * view.zoom
}

function hashCell(seed: number, cell: number): number {
  return rng((seed * 7919 + cell * 104729) >>> 0)()
}

export function drawSky(ctx: Ctx, view: View, time: number): void {
  const { w, h } = view
  const horizon = toScreenY(view, GROUND_Y - 40)
  const g = ctx.createLinearGradient(0, 0, 0, Math.max(horizon, 1))
  g.addColorStop(0, PALETTE.skyTop)
  g.addColorStop(0.7, PALETTE.skyHorizon)
  g.addColorStop(1, PALETTE.skyGlow)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  // Stars: a fixed field in a tile, drifting with a tiny parallax so they feel far away.
  const parallax = 0.04
  const tileW = 1400
  const tileH = 900
  const ox = wrap(view.camX * parallax, tileW)
  ctx.fillStyle = PALETTE.star
  for (let tx = -1; tx <= Math.ceil(w / tileW) + 1; tx++) {
    for (let ty = 0; ty <= Math.ceil(horizon / tileH); ty++) {
      for (let i = 0; i < 70; i++) {
        const r1 = hashCell(11, i * 3 + 1)
        const r2 = hashCell(13, i * 3 + 2)
        const r3 = hashCell(17, i * 3 + 3)
        const sx = tx * tileW - ox + r1 * tileW
        const sy = ty * tileH + r2 * tileH
        if (sy > horizon - 40) continue
        const twinkle = 0.6 + 0.4 * Math.sin(time * (0.8 + r3 * 1.5) + i)
        const size = 0.8 + r3 * 1.6
        ctx.globalAlpha = twinkle
        ctx.fillRect(sx, sy, size, size)
      }
    }
  }
  ctx.globalAlpha = 1

  // Searchlight beams from beyond the horizon, like the reference, very faint.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 3; i++) {
    const baseX = w * (0.2 + i * 0.3) - ((view.camX * 0.02) % w)
    const sway = Math.sin(time * 0.15 + i * 2) * 0.25
    const beam = ctx.createLinearGradient(0, horizon, 0, 0)
    beam.addColorStop(0, withAlpha(PALETTE.purpleLight, 0.14))
    beam.addColorStop(1, withAlpha(PALETTE.purpleLight, 0))
    ctx.fillStyle = beam
    ctx.beginPath()
    ctx.moveTo(baseX, horizon)
    ctx.lineTo(baseX + 24, horizon)
    ctx.lineTo(baseX + 24 + sway * h, -20)
    ctx.lineTo(baseX - 60 + sway * h, -20)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

/** A ridge of mountains or hills: a sum of sines sampled per screen column. */
function drawRidge(
  ctx: Ctx,
  view: View,
  parallax: number,
  baseY: number,
  amp: number,
  color: string,
  seed: number,
  shade?: string,
): void {
  const { w } = view
  const p = new Path2D()
  const y0 = toScreenY(view, baseY)
  p.moveTo(-10, view.h + 10)
  p.lineTo(-10, y0)
  const r = rng(seed)
  const f1 = 0.0025 + r() * 0.001
  const f2 = 0.006 + r() * 0.003
  const f3 = 0.017 + r() * 0.01
  const ph = r() * 100
  for (let sx = -10; sx <= w + 10; sx += 6) {
    const wx = view.camX * parallax + (sx - w / 2) / view.zoom
    const hgt =
      Math.sin(wx * f1 + ph) * 0.55 + Math.sin(wx * f2 + ph * 2) * 0.3 + Math.sin(wx * f3 + ph * 3) * 0.15
    p.lineTo(sx, y0 - (hgt * 0.5 + 0.5) * amp * view.zoom)
  }
  p.lineTo(w + 10, y0)
  p.lineTo(w + 10, view.h + 10)
  p.closePath()
  ctx.fillStyle = color
  ctx.fill(p)
  if (shade) {
    ctx.save()
    ctx.clip(p)
    ctx.globalAlpha = 0.35
    ctx.fillStyle = halftone(ctx, shade, 7, 0.26)
    ctx.fillRect(0, 0, w, view.h)
    ctx.restore()
  }
  ink(ctx, p, 1.5, PALETTE.ink)
}

/** A line of far trees, round crowns in silhouette, one per cell. */
function drawTreeline(
  ctx: Ctx,
  view: View,
  parallax: number,
  baseY: number,
  cell: number,
  seed: number,
  color: string,
): void {
  const { w } = view
  const y0 = toScreenY(view, baseY)
  const worldLeft = view.camX * parallax - w / 2 / view.zoom - cell
  const worldRight = view.camX * parallax + w / 2 / view.zoom + cell
  const p = new Path2D()
  for (let c = Math.floor(worldLeft / cell); c <= Math.ceil(worldRight / cell); c++) {
    const r = hashCell(seed, c)
    const r2 = hashCell(seed + 1, c)
    if (r > 0.82) continue
    const wx = c * cell + r2 * cell
    const sx = (wx - view.camX * parallax) * view.zoom + w / 2
    const size = (26 + r * 34) * view.zoom
    const cy = y0 - size * 0.9
    p.moveTo(sx + size * 0.55, cy)
    p.arc(sx, cy, size * 0.55, 0, Math.PI * 2)
    p.moveTo(sx + size * 0.4 - size * 0.35, cy + size * 0.3)
    p.arc(sx - size * 0.35, cy + size * 0.3, size * 0.4, 0, Math.PI * 2)
    p.moveTo(sx + size * 0.4 + size * 0.35, cy + size * 0.3)
    p.arc(sx + size * 0.35, cy + size * 0.3, size * 0.4, 0, Math.PI * 2)
    p.rect(sx - size * 0.05, cy, size * 0.1, size * 0.95)
  }
  p.rect(-10, y0, w + 20, view.h - y0 + 10)
  ctx.fillStyle = color
  ctx.fill(p)
}

export function drawBackdrop(ctx: Ctx, view: View): void {
  drawRidge(ctx, view, 0.12, GROUND_Y - 150, 230, PALETTE.mountainFar, 3, '#2a3270')
  drawRidge(ctx, view, 0.22, GROUND_Y - 80, 150, PALETTE.mountainNear, 5, '#1d2552')
  drawTreeline(ctx, view, 0.4, GROUND_Y - 6, 70, 21, PALETTE.treeFar)
}

/** Ground, the road band with its markings, and the near grass. Full parallax (1). */
export function drawGround(ctx: Ctx, view: View): void {
  const { w, h } = view
  const gy = toScreenY(view, GROUND_Y)
  const rt = toScreenY(view, ROAD_TOP)
  const rb = toScreenY(view, ROAD_BOTTOM)
  // Grass strip between the buildings and the road.
  ctx.fillStyle = PALETTE.ground
  ctx.fillRect(0, gy - 2, w, rt - gy + 2)
  ctx.save()
  ctx.globalAlpha = 0.5
  ctx.fillStyle = halftone(ctx, PALETTE.groundLight, 6, 0.28)
  ctx.fillRect(0, gy, w, rt - gy)
  ctx.restore()
  // Kerb.
  ctx.fillStyle = PALETTE.concreteLight
  ctx.fillRect(0, rt - 6 * view.zoom, w, 6 * view.zoom)
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(0, rt - 7.5 * view.zoom, w, 1.5 * view.zoom)
  // Asphalt.
  ctx.fillStyle = PALETTE.road
  ctx.fillRect(0, rt, w, rb - rt)
  ctx.save()
  ctx.globalAlpha = 0.35
  ctx.fillStyle = halftone(ctx, PALETTE.roadEdge, 5, 0.3)
  ctx.fillRect(0, rt, w, (rb - rt) * 0.5)
  ctx.restore()
  // Centre line, dashed, scrolling with the world.
  const dash = 70 * view.zoom
  const gap = 50 * view.zoom
  const period = dash + gap
  const start = -wrap(view.camX * view.zoom, period)
  const ly = toScreenY(view, (ROAD_TOP + ROAD_BOTTOM) / 2)
  ctx.fillStyle = PALETTE.roadLine
  for (let sx = start - period; sx < w + period; sx += period)
    ctx.fillRect(sx, ly - 2 * view.zoom, dash, 4 * view.zoom)
  // Edge lines.
  ctx.fillStyle = PALETTE.roadLine
  ctx.globalAlpha = 0.6
  ctx.fillRect(0, rt + 4 * view.zoom, w, 2 * view.zoom)
  ctx.fillRect(0, rb - 6 * view.zoom, w, 2 * view.zoom)
  ctx.globalAlpha = 1
  // Near grass below the road, to the bottom of the screen.
  ctx.fillStyle = PALETTE.groundLight
  ctx.fillRect(0, rb, w, h - rb + 2)
  ctx.save()
  ctx.globalAlpha = 0.45
  ctx.fillStyle = halftone(ctx, PALETTE.grass, 7, 0.3)
  ctx.fillRect(0, rb, w, h - rb + 2)
  ctx.restore()
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(0, rb, w, 2 * view.zoom)
}

/** Foreground bushes in front of the road, moving faster than the van (parallax 1.25). */
export function drawForeground(ctx: Ctx, view: View): void {
  const parallax = 1.25
  const cell = 420
  const baseY = ROAD_BOTTOM + 60
  const worldLeft = view.camX * parallax - view.w / 2 / view.zoom - cell
  const worldRight = view.camX * parallax + view.w / 2 / view.zoom + cell
  ctx.save()
  ctx.translate(view.w / 2, view.h / 2)
  ctx.scale(view.zoom, view.zoom)
  ctx.translate(-view.camX * parallax, -view.camY)
  for (let c = Math.floor(worldLeft / cell); c <= Math.ceil(worldRight / cell); c++) {
    const r = hashCell(31, c)
    if (r > 0.7) continue
    const wx = c * cell + hashCell(37, c) * cell
    bush(ctx, wx, baseY + r * 30, 90 + r * 80, c)
  }
  ctx.restore()
}

/** The parking pad: a lit ring on the road in front of a place. */
export function drawPad(ctx: Ctx, x: number, planned: boolean, pulse: number, near: boolean): void {
  const color = planned ? '#9394a1' : PALETTE.purple
  const rx = 80 + pulse * 6
  const ry = 18 + pulse * 1.5
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const g = ctx.createRadialGradient(x, LANE_Y + 8, 0, x, LANE_Y + 8, rx * 1.4)
  g.addColorStop(0, withAlpha(color, near ? 0.35 : 0.18))
  g.addColorStop(1, withAlpha(color, 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(x, LANE_Y + 8, rx * 1.4, ry * 1.4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.beginPath()
  ctx.ellipse(x, LANE_Y + 8, rx, ry, 0, 0, Math.PI * 2)
  ctx.lineWidth = 5
  ctx.strokeStyle = withAlpha(color, near ? 1 : 0.8)
  ctx.stroke()
}

/** A floating paper label with the place name, like a sign on a post. */
let labelFont = '700 26px "Barlow Condensed", "Arial Narrow", sans-serif'
/** Called once the game font is known (next/font generates the family name at build time). */
export function setLabelFont(family: string): void {
  labelFont = `700 26px ${family}`
}

export function drawLabel(
  ctx: Ctx,
  x: number,
  y: number,
  title: string,
  planned: boolean,
  near: boolean,
): void {
  ctx.font = labelFont
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  const padX = 18
  const text = title.toUpperCase()
  const tw = ctx.measureText(text).width
  const w = tw + padX * 2 + 22
  const h = 44
  const bx = x - w / 2
  const by = y - h
  const p = new Path2D()
  p.roundRect(bx, by, w, h, 10)
  ctx.fillStyle = planned ? '#d9d8e0' : PALETTE.paper
  ctx.fill(p)
  ink(ctx, p, near ? 3 : 2)
  // Post.
  ctx.fillStyle = PALETTE.ink
  ctx.fillRect(x - 2, y, 4, 36)
  // Key mark.
  ctx.fillStyle = planned ? '#8d8d99' : PALETTE.purple
  ctx.beginPath()
  ctx.arc(bx + padX, y - h / 2, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(bx + padX + 4, y - h / 2 - 2, 12, 4)
  ctx.fillStyle = PALETTE.ink
  ctx.fillText(text, x + 11, y - h / 2 + 2)
}

/** Lamp posts between places, with a halftone cone of light on the ground. */
export function drawLamp(ctx: Ctx, x: number, lit: boolean): void {
  const post = rect(x - 3, GROUND_Y - 150, 6, 150)
  ctx.fillStyle = PALETTE.ink
  ctx.fill(post)
  ctx.fillRect(x - 3, GROUND_Y - 152, 34, 6)
  ctx.fillStyle = lit ? PALETTE.windowWarm : PALETTE.glass
  ctx.beginPath()
  ctx.roundRect(x + 20, GROUND_Y - 160, 24, 14, 4)
  ctx.fill()
  ink(ctx, rect(x + 20, GROUND_Y - 160, 24, 14), 2)
  if (!lit) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const g = ctx.createLinearGradient(0, GROUND_Y - 150, 0, ROAD_BOTTOM)
  g.addColorStop(0, withAlpha(PALETTE.windowWarm, 0.22))
  g.addColorStop(1, withAlpha(PALETTE.windowWarm, 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(x + 22, GROUND_Y - 148)
  ctx.lineTo(x + 42, GROUND_Y - 148)
  ctx.lineTo(x + 140, ROAD_BOTTOM)
  ctx.lineTo(x - 60, ROAD_BOTTOM)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export { tree }
