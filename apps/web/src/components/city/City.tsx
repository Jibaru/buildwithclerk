'use client'

import type { Locale, Project } from '@buildwithclerk/registry'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Anchor, DriveHandle } from '@/game/road/createRoad'
import { CityHud } from './CityHud'
import { CityIndex } from './CityIndex'
import { PlacePreview, preloadPreviews } from './PlacePreview'
import { ProjectPanel } from './ProjectPanel'
import { TouchControls } from './TouchControls'

export function City({
  projects,
  locale,
  initialSlug,
}: {
  projects: Project[]
  locale: Locale
  initialSlug: string | null
}) {
  const host = useRef<HTMLDivElement>(null)
  const game = useRef<DriveHandle | null>(null)
  const [ready, setReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const [near, setNear] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(initialSlug)
  const [indexOpen, setIndexOpen] = useState(false)
  const [focus, setFocus] = useState<string | null>(null)
  const anchor = useRef<Anchor | null>(null)

  // The game is created once; projects and the deep link are read at mount only.
  const mountArgs = useRef({ projects, initialSlug })

  useEffect(() => {
    let handle: DriveHandle | null = null
    let cancelled = false
    const { projects: initialProjects, initialSlug: startAt } = mountArgs.current
    import('@/game/road/createRoad').then(({ createRoad }) => {
      if (cancelled || !host.current) return
      handle = createRoad(host.current, initialProjects, {
        startAt,
        onProgress: setProgress,
        onReady: () => setReady(true),
        onNear: setNear,
        onEnter: (slug) => setOpen(slug),
        onFocus: setFocus,
        onAnchor: (a) => {
          anchor.current = a
        },
      })
      game.current = handle
    })
    return () => {
      cancelled = true
      handle?.destroy()
      game.current = null
    }
  }, [])

  useEffect(() => {
    game.current?.setFrozen(open !== null || indexOpen)
    const url = new URL(window.location.href)
    if (open) url.searchParams.set('at', open)
    else url.searchParams.delete('at')
    window.history.replaceState(null, '', url)
  }, [open, indexOpen])

  // Warm the previews of the focused place and its neighbours so the card never pops in empty.
  useEffect(() => {
    if (!focus) return
    const i = projects.findIndex((p) => p.slug === focus)
    if (i < 0) return
    const n = projects.length
    preloadPreviews([focus, projects[(i + 1) % n]?.slug ?? '', projects[(i + n - 1) % n]?.slug ?? ''])
  }, [focus, projects])

  const close = useCallback(() => setOpen(null), [])
  const pick = useCallback((slug: string) => {
    setIndexOpen(false)
    game.current?.driveTo(slug)
  }, [])

  const project = open ? (projects.find((p) => p.slug === open) ?? null) : null
  const nearTitle = near ? (projects.find((p) => p.slug === near)?.title ?? null) : null
  const focusedProject =
    focus && !open && !indexOpen ? (projects.find((p) => p.slug === focus) ?? null) : null

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#070a1f]">
      <div ref={host} className="absolute inset-0 [&>canvas]:size-full" />
      <TouchControls
        enabled={ready && !open && !indexOpen}
        canEnter={near !== null}
        onInput={(dir) => game.current?.setInput(dir)}
        onEnter={() => game.current?.enter()}
      />
      <CityHud
        total={projects.length}
        ready={ready}
        progress={progress}
        nearTitle={nearTitle}
        indexOpen={indexOpen}
        onToggleIndex={() => setIndexOpen((v) => !v)}
      />
      <CityIndex
        projects={projects}
        locale={locale}
        open={indexOpen}
        onPick={pick}
        onClose={() => setIndexOpen(false)}
      />
      <PlacePreview
        project={focusedProject}
        locale={locale}
        anchorRef={anchor}
        onOpen={(slug) => setOpen(slug)}
      />
      <ProjectPanel project={project} locale={locale} onClose={close} />
    </div>
  )
}
