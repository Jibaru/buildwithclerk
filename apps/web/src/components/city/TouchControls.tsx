'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/lib/cn'

const btn =
  'pointer-events-auto flex h-14 select-none items-center justify-center rounded-xl bg-gray-950/80 text-white ring-[0.5px] ring-white/15 backdrop-blur-md active:bg-purple-500/80'

/** On-screen controls for touch devices: hold to drive, tap to enter. Hidden with a mouse. */
export function TouchControls({
  enabled,
  canEnter,
  onInput,
  onEnter,
}: {
  enabled: boolean
  canEnter: boolean
  onInput: (dir: -1 | 0 | 1) => void
  onEnter: () => void
}) {
  const t = useTranslations('hud')
  const hold = (dir: -1 | 1) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      onInput(dir)
    },
    onPointerUp: () => onInput(0),
    onPointerCancel: () => onInput(0),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  })
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-20 z-20 hidden items-end justify-between gap-3 px-4 pointer-coarse:flex',
        !enabled && 'invisible',
      )}
    >
      <div className="flex gap-2">
        <button type="button" aria-label={t('left')} className={cn(btn, 'w-16 text-xl')} {...hold(-1)}>
          ◀
        </button>
        <button type="button" aria-label={t('right')} className={cn(btn, 'w-16 text-xl')} {...hold(1)}>
          ▶
        </button>
      </div>
      <button
        type="button"
        onClick={onEnter}
        className={cn(
          btn,
          'px-5 text-sm font-medium transition',
          canEnter ? 'bg-purple-500/90' : 'invisible',
        )}
      >
        {t('enter')}
      </button>
    </div>
  )
}
