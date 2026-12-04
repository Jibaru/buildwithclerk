'use client'

import type { Locale, Project } from '@buildwithclerk/registry'
import { easings } from '@buildwithclerk/ui'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import { StatusBadge } from '@/components/gallery/StatusBadge'
import type { Anchor } from '@/game/road/createRoad'
import previews from '@/game/road/previews.json'
import { cn } from '@/lib/cn'
import { BuildingThumb } from './BuildingThumb'

const PREVIEWS = new Set<string>(previews)
const CARD_W = 320

export function previewUrl(slug: string): string | null {
  return PREVIEWS.has(slug) ? `/previews/${slug}.webp` : null
}

/** Warm the browser cache with the previews of the given projects. */
export function preloadPreviews(slugs: string[]): void {
  for (const slug of slugs) {
    const url = previewUrl(slug)
    if (!url) continue
    const img = new Image()
    img.decoding = 'async'
    img.src = url
  }
}

/**
 * The card that pops up over a place while the pointer hovers it or the van is parked there:
 * a screenshot of the live demo (slowly panning) or the illustrated building for planned
 * ones, the hero feature and a button to open the full project.
 */
export function PlacePreview({
  project,
  locale,
  anchorRef,
  onOpen,
}: {
  project: Project | null
  locale: Locale
  /** Updated every frame by the game; read here without re-rendering. */
  anchorRef: React.RefObject<Anchor | null>
  onOpen: (slug: string) => void
}) {
  const t = useTranslations('preview')
  const box = useRef<HTMLDivElement>(null)

  // Follow the building: position the card from the anchor on every animation frame.
  useEffect(() => {
    if (!project) return
    let raf = 0
    const place = () => {
      const a = anchorRef.current
      const el = box.current
      if (a && el && a.slug === project.slug) {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const w = Math.min(CARD_W, vw - 24)
        const h = el.offsetHeight
        let left = a.x - w / 2
        left = Math.max(12, Math.min(vw - w - 12, left))
        // Above the building when there is room, otherwise just under the HUD.
        let top = a.top - h - 56
        if (top < 72) top = Math.min(72, vh - h - 160)
        if (vh < 520 || vw < 640) top = Math.max(72, Math.min(top, vh * 0.52 - h))
        el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
        el.style.width = `${w}px`
      }
      raf = requestAnimationFrame(place)
    }
    raf = requestAnimationFrame(place)
    return () => cancelAnimationFrame(raf)
  }, [project, anchorRef])

  const hero = project?.features.find((f) => f.id === project.heroFeature)
  const shot = project ? previewUrl(project.slug) : null

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key={project.slug}
          ref={box}
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 6 }}
          transition={{ duration: 0.22, ease: easings.easeOutCubic }}
          className="pointer-events-auto absolute top-0 left-0 z-30 will-change-transform"
          style={{ width: CARD_W }}
        >
          <button
            type="button"
            onClick={() => onOpen(project.slug)}
            className="group block w-full overflow-hidden rounded-xl bg-[#f3efe6] text-left text-[#0b0c1a] shadow-[6px_6px_0_#0b0c1a] ring-[2.5px] ring-[#0b0c1a]"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-[#1b1f4d] ring-[2px] ring-[#0b0c1a] ring-inset">
              {shot ? (
                // biome-ignore lint/performance/noImgElement: a plain img keeps the card light and lets us preload by URL.
                <img
                  src={shot}
                  alt=""
                  width={960}
                  height={600}
                  className="motion-safe:animate-kenburns size-full object-cover object-top"
                />
              ) : (
                <BuildingThumb slug={project.slug} lit={project.status !== 'planned'} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,transparent_55%,rgba(11,12,26,0.45))]" />
              <div className="absolute top-2 left-2">
                <StatusBadge status={project.status} />
              </div>
            </div>
            <div className="flex flex-col gap-1 px-3.5 pt-3 pb-3.5">
              <span className="font-game text-[11px] font-semibold tracking-[0.18em] text-[#4b2fb8] uppercase">
                {hero ? hero.name[locale] : t('project')}
              </span>
              <span className="font-game text-2xl leading-none font-bold tracking-wide uppercase">
                {project.title}
              </span>
              <span className="mt-1 line-clamp-2 text-sm leading-5 text-[#2b2f4a]">
                {project.tagline[locale]}
              </span>
              <span
                className={cn(
                  'font-game mt-2 inline-flex h-8 w-fit items-center rounded-md bg-[#6c47ff] px-3 text-sm font-semibold tracking-wider text-white uppercase ring-[2px] ring-[#0b0c1a]',
                  'transition group-hover:translate-x-0.5 group-hover:bg-[#4b2fb8]',
                )}
              >
                {t('open')} →
              </span>
            </div>
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
