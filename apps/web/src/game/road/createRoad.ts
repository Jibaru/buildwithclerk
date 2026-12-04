import type { Project } from '@buildwithclerk/registry'
import { halftone, PALETTE, withAlpha } from './style'
import { drawVan, loadVanSprites, VAN_LENGTH, Van, type VanSprites } from './van2d'
import {
  buildWorld,
  drawBackdrop,
  drawForeground,
  drawGround,
  drawLabel,
  drawLamp,
  drawPad,
  drawSky,
  GROUND_Y,
  NEAR,
  ROAD_BOTTOM,
  SPACING,
  type Stop,
  setLabelFont,
  toScreenY,
  type View,
  wrap,
  wrapDelta,
} from './world'

export type Anchor = {
  slug: string
  /** Screen-space (CSS px) centre x and top y of the place, and its width. */
  x: number
  top: number
  width: number
  /** Why it is focused: the pointer is over it, or the van is parked there. */
  reason: 'hover' | 'near'
}

export type DriveEvents = {
  onProgress: (ratio: number) => void
  onReady: () => void
  onNear: (slug: string | null) => void
  onEnter: (slug: string) => void
  /** The focused place changed (hovered with a pointer, or parked at). */
  onFocus?: (slug: string | null) => void
  /** Every frame while a place is focused: where it is on screen. */
  onAnchor?: (anchor: Anchor | null) => void
}

export type DriveHandle = {
  setFrozen: (frozen: boolean) => void
  /** Teleport to a place (deep links). */
  goTo: (slug: string) => void
  /** Drive there along the road and open it on arrival. */
  driveTo: (slug: string) => void
  /** Touch controls: -1 left, 0 release, 1 right. */
  setInput: (dir: -1 | 0 | 1) => void
  /** Open the place the van is parked at, if any. */
  enter: () => void
  destroy: () => void
}

/** Design height in world units that should fit vertically on a landscape screen. */
const DESIGN_H = 800
const MIN_VISIBLE_W = 760

/**
 * The 2D landing: a night road drawn like a screen print, one illustrated place per project,
 * and the Clerk Van driving left or right. Arrows or A/D drive, space brakes, E enters at a
 * pad; on touch, hold a side of the screen or tap a place and the van drives there.
 */
export function createRoad(
  parent: HTMLElement,
  projects: Project[],
  events: DriveEvents & { startAt?: string | null },
): DriveHandle {
  const canvas = document.createElement('canvas')
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.style.touchAction = 'none'
  parent.appendChild(canvas)
  const maybeCtx = canvas.getContext('2d', { alpha: false })
  if (!maybeCtx) throw new Error('2d context unavailable')
  const ctx: CanvasRenderingContext2D = maybeCtx

  const world = buildWorld(projects)
  const van = new Van()
  const view: View = { camX: 0, camY: -120, zoom: 1, w: 1, h: 1 }
  let dpr = 1
  let sprites: VanSprites | null = null
  let frozen = false
  let near: Stop | null = null
  let autopilot: { stop: Stop } | null = null
  let touchInput: -1 | 0 | 1 = 0
  let holdInput: -1 | 0 | 1 = 0
  const keys = new Set<string>()
  let raf = 0
  let last = performance.now()
  let time = 0
  let destroyed = false
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gameFont = getComputedStyle(document.documentElement).getPropertyValue('--font-game').trim()
  if (gameFont) {
    setLabelFont(gameFont)
    document.fonts.load(`700 26px ${gameFont}`).catch(() => {})
  }
  let hover: Stop | null = null
  let focused: Stop | null = null
  let lastAnchorSlug: string | null = null

  const start = world.stops[0]
  van.x = start ? wrap(start.x - SPACING * 0.45, world.length) : 0
  view.camX = van.x

  function resize(): void {
    const r = parent.getBoundingClientRect()
    view.w = Math.max(1, r.width)
    view.h = Math.max(1, r.height)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(view.w * dpr)
    canvas.height = Math.round(view.h * dpr)
    let zoom = view.h / DESIGN_H
    if (view.w / zoom < MIN_VISIBLE_W) zoom = view.w / MIN_VISIBLE_W
    view.zoom = Math.max(0.35, Math.min(1.4, zoom))
    // Put the road at ~78 % of the screen height on landscape screens and ~60 % on portrait
    // phones, so the touch controls and the HUD sit on the near grass, not on the van.
    const visibleH = view.h / view.zoom
    const roadAt = view.w >= view.h ? 0.8 : 0.64
    view.camY = ROAD_BOTTOM - (roadAt - 0.5) * visibleH
  }
  const ro = new ResizeObserver(resize)
  ro.observe(parent)
  resize()

  // ---- input -------------------------------------------------------------------------
  function onKey(e: KeyboardEvent, down: boolean): void {
    const k = e.key.toLowerCase()
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', ' '].includes(k)) {
      if (down) keys.add(k)
      else keys.delete(k)
      if (down && e.target === document.body) e.preventDefault()
      if (down) autopilot = null
    }
    if (down && (k === 'e' || k === 'enter') && !frozen) enter()
  }
  const keyDown = (e: KeyboardEvent) => onKey(e, true)
  const keyUp = (e: KeyboardEvent) => onKey(e, false)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  const blur = () => {
    keys.clear()
    holdInput = 0
  }
  window.addEventListener('blur', blur)

  let pointerDownAt = 0
  let pointerDownX = 0
  let pointerId: number | null = null
  let holdTimer = 0
  const onPointerDown = (e: PointerEvent) => {
    if (frozen || pointerId !== null) return
    pointerId = e.pointerId
    pointerDownAt = performance.now()
    pointerDownX = e.clientX
    canvas.setPointerCapture(e.pointerId)
    const side: -1 | 1 = e.clientX < view.w / 2 ? -1 : 1
    holdTimer = window.setTimeout(() => {
      holdInput = side
      autopilot = null
    }, 220)
  }
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return
    pointerId = null
    window.clearTimeout(holdTimer)
    const wasHold = holdInput !== 0
    holdInput = 0
    if (wasHold || frozen) return
    if (performance.now() - pointerDownAt > 400 || Math.abs(e.clientX - pointerDownX) > 12) return
    const hit = hitStop(e.clientX, e.clientY)
    if (hit) {
      if (near && hit.slug === near.slug) enter()
      else driveTo(hit.slug)
    } else if (near && isVanHit(e.clientX, e.clientY)) enter()
  }
  const onPointerCancel = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return
    pointerId = null
    window.clearTimeout(holdTimer)
    holdInput = 0
  }
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || frozen) return
    const hit = hitStop(e.clientX, e.clientY)
    if (hit?.slug !== hover?.slug) {
      hover = hit
      canvas.style.cursor = hit ? 'pointer' : ''
      updateFocus()
    }
  }
  const onPointerLeave = () => {
    if (hover) {
      hover = null
      canvas.style.cursor = ''
      updateFocus()
    }
  }
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerCancel)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerleave', onPointerLeave)

  function screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return { x: view.camX + (sx - view.w / 2) / view.zoom, y: view.camY + (sy - view.h / 2) / view.zoom }
  }
  function hitStop(sx: number, sy: number): Stop | null {
    const p = screenToWorld(sx, sy)
    for (const s of world.stops) {
      const dx = wrapDelta(s.x, p.x, world.length)
      const halfW = Math.max(s.building.width / 2, 140)
      if (Math.abs(dx) <= halfW && p.y >= GROUND_Y - s.building.height - 80 && p.y <= ROAD_BOTTOM) return s
    }
    return null
  }
  function isVanHit(sx: number, sy: number): boolean {
    const p = screenToWorld(sx, sy)
    return (
      Math.abs(wrapDelta(van.x, p.x, world.length)) < VAN_LENGTH * 0.6 &&
      p.y > GROUND_Y - 160 &&
      p.y < ROAD_BOTTOM
    )
  }

  // ---- actions -----------------------------------------------------------------------
  function findStop(slug: string): Stop | null {
    return world.stops.find((s) => s.slug === slug) ?? null
  }
  function enter(): void {
    if (near) {
      autopilot = null
      events.onEnter(near.slug)
    }
  }
  function goTo(slug: string): void {
    const s = findStop(slug)
    if (!s) return
    autopilot = null
    van.x = s.x
    van.speed = 0
    view.camX = s.x
  }
  function driveTo(slug: string): void {
    const s = findStop(slug)
    if (!s) return
    autopilot = { stop: s }
  }

  // ---- loop --------------------------------------------------------------------------
  function keyboardInput(): { dir: number; brake: boolean } {
    let dir = 0
    if (keys.has('arrowright') || keys.has('d') || keys.has('arrowup') || keys.has('w')) dir += 1
    if (keys.has('arrowleft') || keys.has('a') || keys.has('arrowdown') || keys.has('s')) dir -= 1
    return { dir, brake: keys.has(' ') }
  }

  function step(dt: number): void {
    let { dir, brake } = keyboardInput()
    if (dir === 0) dir = holdInput || touchInput
    if (autopilot) {
      const dx = wrapDelta(van.x, autopilot.stop.x, world.length)
      const stopDist = (van.speed * van.speed) / (2 * van.brake * 0.9)
      if (Math.abs(dx) < 6 && Math.abs(van.speed) < 30) {
        van.speed = 0
        van.x = autopilot.stop.x
        const arrived = autopilot.stop
        autopilot = null
        updateNear()
        if (near && near.slug === arrived.slug) events.onEnter(arrived.slug)
      } else if (Math.abs(dx) <= stopDist + 4 && Math.sign(van.speed) === Math.sign(dx)) {
        dir = 0
        brake = true
      } else {
        dir = Math.sign(dx)
        brake = false
      }
    }
    van.update(dt, dir, brake)
    van.x = wrap(van.x, world.length)
    updateNear()
    // Camera: follow with look-ahead in the direction of travel.
    const lead = van.facing * Math.min(1, Math.abs(van.speed) / van.maxSpeed) * 160
    const target = van.x + lead
    const d = wrapDelta(view.camX, target, world.length)
    view.camX = wrap(view.camX + d * (1 - Math.exp(-4 * dt)), world.length)
  }

  function updateNear(): void {
    let best: Stop | null = null
    let bestD = NEAR
    for (const s of world.stops) {
      const d = Math.abs(wrapDelta(van.x, s.x, world.length))
      if (d < bestD) {
        bestD = d
        best = s
      }
    }
    if (best?.slug !== near?.slug) {
      near = best
      events.onNear(near ? near.slug : null)
      updateFocus()
    }
  }

  function updateFocus(): void {
    const next = hover ?? near
    if (next?.slug !== focused?.slug) {
      focused = next
      events.onFocus?.(focused ? focused.slug : null)
    }
  }

  function emitAnchor(): void {
    if (!events.onAnchor) return
    if (!focused) {
      if (lastAnchorSlug !== null) {
        lastAnchorSlug = null
        events.onAnchor(null)
      }
      return
    }
    const dx = wrapDelta(view.camX, focused.x, world.length)
    lastAnchorSlug = focused.slug
    events.onAnchor({
      slug: focused.slug,
      x: view.w / 2 + dx * view.zoom,
      top: toScreenY(view, GROUND_Y - focused.building.height),
      width: focused.building.width * view.zoom,
      reason: hover && hover.slug === focused.slug ? 'hover' : 'near',
    })
  }

  function render(): void {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawSky(ctx, view, time)
    drawBackdrop(ctx, view)
    drawGround(ctx, view)

    // World space: places, lamps, pads, the van.
    ctx.save()
    ctx.translate(view.w / 2, view.h / 2)
    ctx.scale(view.zoom, view.zoom)
    ctx.translate(-view.camX, -view.camY)
    const halfVisible = view.w / 2 / view.zoom + SPACING
    const visible = world.stops
      .map((s) => ({ s, dx: wrapDelta(view.camX, s.x, world.length) }))
      .filter(({ dx }) => Math.abs(dx) < halfVisible)
    for (const { s, dx } of visible) {
      const x = view.camX + dx
      ctx.save()
      ctx.translate(x, GROUND_Y)
      s.building.draw(ctx, { seed: s.seed, lit: s.status !== 'planned', accent: PALETTE.purple, time })
      ctx.restore()
      drawLamp(ctx, x + SPACING / 2, true)
    }
    for (const { s, dx } of visible) {
      const x = view.camX + dx
      const planned = s.status === 'planned'
      const isNear = near?.slug === s.slug || focused?.slug === s.slug
      // Labels float above the building but never under the HUD at the top of the screen.
      const topLimit = view.camY - view.h / 2 / view.zoom + 120 / view.zoom + 44
      drawLabel(ctx, x, Math.max(GROUND_Y - s.building.height - 40, topLimit), s.title, planned, isNear)
      const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * (isNear ? 5 : 2.2) + s.seed)
      drawPad(ctx, x, planned, pulse, isNear)
    }
    if (sprites) {
      // Draw the van (and its wrapped twin near the seam) in the camera's frame.
      const vd = wrapDelta(view.camX, van.x, world.length)
      const saved = van.x
      van.x = view.camX + vd
      drawVan(ctx, sprites, van, time)
      van.x = saved
    }
    for (const { s, dx } of visible) {
      const x = view.camX + dx
      if (s.building.drawFront) {
        ctx.save()
        ctx.translate(x, GROUND_Y)
        s.building.drawFront(ctx, { seed: s.seed, lit: s.status !== 'planned', accent: PALETTE.purple, time })
        ctx.restore()
      }
    }
    ctx.restore()

    drawForeground(ctx, view)
    post()
  }

  /** The print finish: a halftone screen over everything, and a vignette. */
  function post(): void {
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.globalAlpha = 0.16
    ctx.fillStyle = halftone(ctx, PALETTE.ink, 4, 0.34)
    ctx.fillRect(0, 0, view.w, view.h)
    ctx.restore()
    const v = ctx.createRadialGradient(
      view.w / 2,
      view.h / 2,
      Math.min(view.w, view.h) * 0.4,
      view.w / 2,
      view.h / 2,
      Math.max(view.w, view.h) * 0.75,
    )
    v.addColorStop(0, withAlpha(PALETTE.ink, 0))
    v.addColorStop(1, withAlpha(PALETTE.ink, 0.45))
    ctx.fillStyle = v
    ctx.fillRect(0, 0, view.w, view.h)
  }

  function frame(now: number): void {
    if (destroyed) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!frozen) {
      time += dt
      step(dt)
    } else {
      time += dt * 0.3
      keys.clear()
    }
    render()
    emitAnchor()
    raf = requestAnimationFrame(frame)
  }

  loadVanSprites(events.onProgress)
    .then((s) => {
      if (destroyed) return
      sprites = s
      if (events.startAt) goTo(events.startAt)
      updateNear()
      events.onReady()
    })
    .catch((err) => console.error(err))
  raf = requestAnimationFrame(frame)

  return {
    setFrozen: (f) => {
      frozen = f
      if (f) {
        holdInput = 0
        touchInput = 0
      }
    },
    goTo,
    driveTo,
    setInput: (dir) => {
      touchInput = dir
      if (dir !== 0) autopilot = null
    },
    enter,
    destroy: () => {
      destroyed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', blur)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerCancel)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.remove()
    },
  }
}
