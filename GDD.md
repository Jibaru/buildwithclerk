# Clerk Drive (Build with Clerk · the landing)

> You drive the Clerk Van down one night road, drawn like a screen print. Every place along the road is a product built with Clerk: park at its pad, step in, and take its key.

| | |
| --- | --- |
| Engine | Canvas 2D, hand-rolled, inside the Next.js 16 site at `apps/web` (`src/game/road`); no framework |
| Platform | web, mobile and desktop first: hold-to-drive and tap-to-drive on touch, arrows on keyboard |
| View | side view: the van drives left or right along a road with parallax mountains, tree lines and a starry sky; the camera follows with look-ahead |
| Scope | a hub, not a racing game: one loop, twenty-nine places, zero failure states |
| References | the "Hit the auth jackpot" Clerk illustration (night, halftone, inked outlines, warm windows), vintage travel posters, Crazy Taxi (pick a place, drive there) |

The landing page **is** the drive: `/` is the canvas, full viewport, no scroll. "All projects" in the HUD lists every place and the van drives there by road. `/p/[slug]` is the full page and `/?at=slug` parks you at a place with its panel open. Everything reads the project registry.

## Core loop

Walk to a building (5–15 s). Read its door sign, press E, and a panel slides over the canvas with the project page: what it shows, key code moments, live demo, repo. Open the live demo, sign in, and the demo shows a pixel key with a short code. Come back, hand the code to the building, and it lights up: key collected, XP gained, maybe an achievement. The district's music keeps you walking to the next door.

## First 30 seconds

1. Night-time pixel city fades in from black over 0.6 s; Clerk HQ sits in the plaza under the title "Clerk City". Music is off. A HUD at the bottom shows keys `0/7`, XP `0`, and a play button for the music.
2. The player stands in front of Clerk HQ. A floating hint says "WASD or arrows to walk · E to enter" (desktop) or "Tap anywhere to walk" (touch). Moving dismisses it.
3. The nearest building (Petdex, the first place down the road) has a glowing door sign. Walking into its door zone shows the prompt "E · Petdex".
4. Pressing E opens the project panel. Closing it with Esc grants the first XP (+10, "visited") with a soft chime, and the HUD counter ticks up.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Drive left / right | ← → or A / D (↑ ↓ and W / S also work) | hold the ◀ ▶ buttons, or hold a side of the screen |
| Brake | Space | release |
| Drive to a place | tap it with the mouse | tap it: the van drives there and opens it on arrival |
| Enter the place | E / Enter at a pad | Enter button, or tap the van or the place |
| Close panel | Esc | tap outside / swipe down |

Arcade 1D car: 520 u/s² accel, 900 u/s² brake, 560 u/s top speed, drag proportional to speed. Pressing against the direction of travel brakes first, then the van turns around (the sprite flips). Wheels spin with distance; the body bobs slightly at speed; headlights cast a cone, tail lights glow when braking.

## Mechanics

### Places and the project panel

- The road is a loop *n* × 1,040 units long (14 places today: the site plus thirteen products); positions wrap. Place *i* stands behind the road at `x = (i + 0.5) × 1040`, with a lit pad on the lane in front of it and a lamp post halfway to the next place. Projects still building get a grey pad, dark windows and a grey label.
- Each place is an illustrated archetype from `apps/web/src/game/road/buildings/` (casino tower for the site, fairground for Petdex, pit lane for Clerk Van Run, hangar for Clerk Anywhere, data centre for Blaze, colonnade for Elements, glass villa for Maca, library for LaTeX API, and so on; the slug → archetype map is `places.ts`). Archetypes with no product yet (castle, lighthouse, antenna, crypt, harbour…) stay in the kit for the backlog. A paper label on a post names it.
- Hovering a place with the mouse, or parking at it, pops a **preview card** over the building (`PlacePreview`): a screenshot of the live demo panning slowly (`public/previews/<slug>.webp`, captured by `scripts/previews/capture.mjs`) or the illustrated building for planned projects, the hero feature, the tagline and an Open button. The previews of the focused place and its two neighbours are preloaded so the card never pops in empty.
- Within 90 units of a pad the HUD shows "Press E to enter". E opens the HTML panel with the project; the URL becomes `/?at=<slug>`; the van freezes while the panel is open.
- Tapping a place anywhere on screen drives the van there (shortest way around the loop) and opens it on arrival.

### Keys

- Every live demo mounts a `<ClerkKey />` component after sign-in. It renders a pixel key and a 6-character code derived server-side: `HMAC(projectSecret, siteUserId + dayBucket)`, truncated and base32 encoded.
- The site user id is carried to the demo through the "Live demo" link (`?bwc=<opaque token>`), so the demo can compute a code for that specific visitor. Visitors who open a demo directly see a key with a code that redeems for anyone who signs in with the same email, as a fallback.
- Handing a code to a building posts to `/api/keys/redeem`; the server recomputes the HMAC and grants the key once per project per user.
- Demo users (the "Try as demo user" sign-in token path) are never granted keys.
- XP: visit a building 10, open the code tab in the panel 20, redeem a key 100 (tune).

### Achievements

- `first-key`: redeem any key.
- `district-<name>`: all shipped buildings in a district have their keys.
- `founder`: every shipped key collected. Clerk HQ's roof lights up.
- `audiophile` (secret): hear all six tracks for at least 30 s each.
- Achievements and XP are stored server-side keyed by Clerk user id. Anonymous visitors accumulate in a signed cookie; creating an account migrates the cookie state.

### The van

- `public/models/clerk_van.glb`: the Clerk Van (Ford Transit with the Clerk livery), compressed from 14 MB to 2.75 MB with meshopt and WebP. Headlights on, doors closed. Door clips exist in the model for later (open the sliding door at a pad).

## Win, fail, restart

- **Fail**: none. Nothing in the city can hurt you.
- **Win**: all shipped keys → `founder` achievement, HQ roof lights, a short fanfare, and a shareable card at `/u/<username>`.
- **Restart**: not applicable. Progress is permanent per account.

## Challenge and progression

There is no difficulty curve. Progression is the key count and the growing set of lit buildings. New projects ship as new buildings, so the city grows over time and `founder` can be lost and regained, which is intentional: the badge shows the date it was last earned.

## Game feel

- Footstep SFX alternate left/right every 0.22 s while moving (tune); dust puff particle every 4th step.
- Door prompt pops in with a 0.2 s ease-out-cubic scale from 0.9 (Clerk's house easing).
- Panel open: slide up 24 px + fade over 0.3 s; canvas behind dims to 60 % and blurs 2 px.
- Key redeemed: 0.08 s hit-stop, building windows flash from warm to purple `#6c47ff`, 24 purple sparkle particles, camera shake 2 px for 0.15 s, chime SFX, HUD counter ticks with a spring.
- Achievement: toast slides from the top in Clerk's card style; `founder` adds a 2 s fireworks burst over HQ.
- District boundary: current track crossfades to the district track over 1.5 s; the district name letter-reveals at the top for 2 s.
- `prefers-reduced-motion`: no shake, no particles, instant panel, static hero image on `/`.

## Art direction

- **Style**: a screen-printed night illustration, after the Clerk "Hit the auth jackpot" piece: ink outlines (2 px at zoom 1), flat fills, halftone-dot shading on the side away from the light, warm windows (yellow, orange, pink) glowing against a navy sky, purple `#6c47ff` only on the pads, labels and accents. A 16 % halftone screen and a vignette sit over the whole frame so photos, sprites and vectors share one finish. Everything is drawn with the Canvas 2D API from `src/game/road/style.ts` helpers (`fillShaded`, `ink`, `glowWindow`, `tree`, `bush`); no textures except the van sprites.
- **Layers** (parallax factor): stars and three faint searchlight beams (0.04), far mountains (0.12), near hills (0.22), a far tree line (0.4), the buildings with their trees and lamp posts (1), the road with a scrolling dashed centre line (1), foreground bushes (1.25).
- **The van**: `public/sprites/van-body.png` and `van-wheel.png` are rendered from the real Clerk Van model (`apps/web/scripts/van/render-van.mjs`) in a cel-shaded, inked side view, so the livery is exact; the wheels are separate sprites so they spin. 250 units long on screen.
- **Mobile and desktop first**: the camera zoom fits 800 units of height on landscape screens and at least 760 units of width on portrait phones, so a whole building and the road always fit; on touch, ◀ ▶ and Enter buttons appear.
- **Type**: Barlow Condensed (`--font-game`), bold uppercase with wide tracking, on the sign labels (drawn on the canvas), the HUD pills, the touch buttons, the preview cards and the panel titles; Inter stays for running text. HUD pills are navy ink with a hard offset shadow, cards are paper with a 2.5 px ink ring and a hard shadow, like the labels.
- **UI / HUD**: clerk.com-style dark pills: logo top-left; All projects, GitHub, language and sign-in top-right; keys counter plus the contextual hint bottom-left; controls bottom-right. Project panel slides from the right (bottom sheet on phones).

## Audio

- **Music**: six original loops of about 90 s generated with Suno, off by default, remembered per device. Plaza: main theme, warm synth. Arcade: synthwave with chiptune leads. Downtown: lofi jazz. Market: lofi with Latin percussion. Broadcast: dreamy synth pads. Terminal: minimal techno. Crossfade 1.5 s on district change.
- **SFX** (synthesized with `game-assets/scripts/sfx.mjs`): `step-a`, `step-b`, `prompt-show`, `panel-open`, `panel-close`, `xp-tick`, `key-redeem`, `achievement`, `founder-fanfare`, `ui-hover`, `ui-click`.

## Assets

| Key | Description | Source | Status |
| --- | --- | --- | --- |
| van-body, van-wheel | Side-view cel-shaded sprites of the Clerk Van, rendered from the model by `scripts/van/render-van.mjs` | jibaru/clerk-van (CC BY 4.0 base model) | done |
| buildings | 24 illustrated archetypes drawn in code (`src/game/road/buildings`) | procedural | done |
| backdrop | Sky, stars, beams, mountains, tree lines, road, bushes, lamps, labels, pads | procedural | done |
| music-* | Six loops, see Audio | generate (Suno) | todo |
| sfx-* | Engine loop, horn, pad chime, panel open/close, key | synthesize | todo |

Credits ship in `apps/web/public/models/CREDITS.md`.

## Milestones

1. **M1: Core verb**: the player walks on a placeholder tilemap with collision, camera follow and deadzone, keyboard and tap-to-walk. No buildings. Screenshot: a character on a grey grid.
2. **M2: Loop**: one building with a door zone, prompt, HTML panel open/close with URL sync, and the visit XP tick. Screenshot: panel open over the dimmed city.
3. **M3: Content**: the real 64×40 map with five districts, night lighting, all v1 buildings (shipped or scaffold), avatar picker, keys redeemable end to end against one live demo, achievements persisted.
4. **M4: Juice and ship**: six tracks with crossfade, all SFX, particles and shake, reduced-motion path, static hero fallback, gamepad, `/u/<username>` card.

## Out of scope for v1

- Other players visible in real time ("ghosts"). Planned for v2.
- Building interiors as Phaser scenes. The panel is the interior.
- Virtual d-pad on touch. Tap-to-walk only.
- Avatar customization beyond the 8 presets.
- Day/night cycle. It is always night.
- Quests or NPC dialogue.

## Changelog

- 2026-12-04 (registry): only products that exist are on the road. The fifteen planned in-repo examples left the registry for the catalog backlog; the thirteen real products are places 1–13 and the loop is 14 × 1,040.
- 2026-12-04 (later): hover/park preview cards with live-demo screenshots, and the condensed poster typeface across the game layer.
- 2026-12-04: rebuilt in 2D. The 3D diorama is gone: a side-view night road drawn with Canvas 2D in a screen-print style (ink, halftone, warm windows), illustrated building archetypes per project, the van as cel-shaded sprites rendered from the model, mobile-first controls.
- 2026-11-23: thirteen products from the Jibaru, crafter-station and crafter-games repositories joined the loop (places 16–28); the loop grew 1.65× to keep neighbours 80 m apart.
- 2026-10-19: GDD created after a three-round design interview.
- 2026-10-21 (later): realistic landscape: HDRI sky and IBL, PBR splat terrain, PBR road, ez-tree forests, GPU grass, Poly Haven photoscans. Built by two parallel agents (environment, vegetation) and integrated.
- 2026-10-21: rebuilt in 3D as Clerk Drive: the Clerk Van on a single road loop with one detailed Kenney-kit place per project, chase camera, tap-to-drive autopilot. The Phaser city and the tile map are gone.
- 2026-10-19: the city became the landing page itself (no gallery grid). Map generated procedurally from the registry (`apps/web/src/game/citymap.ts`): plaza + fountain, six 2-tile roads, pavement, BFS-paved paths to every door, lamps and trees. Buildings are 3×3 wall sets from kenney:rpg-urban-pack with a door and three windows; planned projects render gray. Player avatars come from the same pack (6 characters, 4 directions, 3 frames). M1 and M3 merged accordingly.
