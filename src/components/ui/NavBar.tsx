import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from 'glisse'
import { ChevronLeft } from './icons'

interface Props {
  title?: ReactNode
  /** Large iOS-style title rendered under the bar; the compact title fades in once it scrolls under the bar. */
  largeTitle?: boolean
  left?: ReactNode
  right?: ReactNode
  children?: ReactNode
}

/**
 * Tracks whether content has scrolled under the bar and whether the large title has fully gone under it.
 * Measured from the real layout, so a title that wraps onto several lines still switches at the right moment.
 */
function useBarState(header: React.RefObject<HTMLElement | null>, largeTitle: React.RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ scrolled: false, titleHidden: false })
  useLayoutEffect(() => {
    const update = () => {
      const barBottom = header.current?.getBoundingClientRect().bottom ?? 0
      const titleBottom = largeTitle.current?.getBoundingClientRect().bottom
      const scrolled = window.scrollY > 2
      const titleHidden = titleBottom === undefined || titleBottom <= barBottom
      setState((s) => (s.scrolled === scrolled && s.titleHidden === titleHidden ? s : { scrolled, titleHidden }))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  })
  return state
}

/** iOS 26 navigation bar: glass buttons float over the content, which fades out under the bar as it scrolls. */
export function NavBar({ title, largeTitle, left, right, children }: Props) {
  const headerRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const { scrolled, titleHidden } = useBarState(headerRef, titleRef)
  const showCompact = !largeTitle || titleHidden

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-30 pt-[env(safe-area-inset-top)]">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 -bottom-5 bg-bg/80 mask-[linear-gradient(to_bottom,black_calc(100%-20px),transparent)] backdrop-blur-xl transition-opacity duration-200 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="relative mx-auto grid h-14 max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3">
          <div className="flex min-w-0 items-center justify-start gap-2">{left}</div>
          <div
            className={`max-w-[50vw] truncate text-center text-[15px] font-semibold transition-opacity duration-200 sm:max-w-sm ${
              showCompact ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {title}
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2">{right}</div>
        </div>
      </header>
      {largeTitle && (
        <div className="mx-auto max-w-2xl px-4 pt-0 pb-1.5">
          <h1 ref={titleRef} className="text-[30px] leading-9 font-bold tracking-[0.3px]">{title}</h1>
          {children}
        </div>
      )}
    </>
  )
}

/** Round glass "back" button; `label` names where it leads for assistive technology. */
export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button size="lg" icon={<ChevronLeft />} aria-label={label} title={label} onClick={onClick} />
}
