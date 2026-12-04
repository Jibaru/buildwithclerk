import type { Ctx } from '../style'

/**
 * One illustrated place beside the road. Drawn in world units with the origin at the centre
 * of the building's footprint on the ground line (x = 0, y = 0); up is negative y. The
 * renderer translates so that (0, 0) lands on the pad in front of the place.
 */
export type BuildingSpec = {
  /** Stable seed for props, window states and small variations. */
  seed: number
  /** Planned projects are drawn unlit: dark windows, no glow, desaturated accents. */
  lit: boolean
  /** Accent colour for signs, awnings and flags; the project's purple by default. */
  accent: string
  /** Seconds since start, for subtle window flicker and blinking lights. */
  time: number
}

export type Building = {
  /** Archetype key, e.g. `villa`. */
  key: string
  /** Footprint width in world units. Used for spacing, tap targets and collisions. */
  width: number
  /** Height above the ground line, for sign placement and camera framing. */
  height: number
  /** Draw everything behind the road: the building, its trees, its ground props. */
  draw: (ctx: Ctx, spec: BuildingSpec) => void
  /**
   * Optional foreground pass drawn in front of the van (a fence, a lamp post, a low wall).
   * Keep it to the sides so it never covers the parked van.
   */
  drawFront?: (ctx: Ctx, spec: BuildingSpec) => void
}
