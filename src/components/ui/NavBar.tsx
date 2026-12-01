import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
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
  const { key } = useLocation()
  const [state, setState] = useState({ key, scrolled: false, titleHidden: false, animate: false })
  useLayoutEffect(() => {
    const update = (animate: boolean) => {
      const barBottom = header.current?.getBoundingClientRect().bottom ?? 0
      const titleBottom = largeTitle.current?.getBoundingClientRect().bottom
      const scrolled = window.scrollY > 2
      const titleHidden = titleBottom === undefined || titleBottom <= barBottom
      setState((s) =>
        s.key === key && s.scrolled === scrolled && s.titleHidden === titleHidden
          ? s
          : { key, scrolled, titleHidden, animate },
      )
    }
    // ScrollRestoration applies the new page's scroll in its own layout effect after this one,
    // so measure on the next frame and without animation.
    const frame = requestAnimationFrame(() => update(false))
    const onScroll = () => update(true)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [header, largeTitle, key])
  // Every navigation starts with no bar background until the new page has been measured.
  return state.key === key ? state : { key, scrolled: false, titleHidden: false, animate: false }
}

/** iOS 26 navigation bar: glass buttons float over the content, which fades out under the bar as it scrolls. */
export function NavBar({ title, largeTitle, left, right, children }: Props) {
  const headerRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const { scrolled, titleHidden, animate } = useBarState(headerRef, titleRef)
  const showCompact = !largeTitle || titleHidden
  const fade = animate ? 'transition-opacity duration-200' : ''
  // WebKit (iOS PWA) keeps applying a backdrop-filter even at opacity 0 / visibility hidden, frosting the bar
  // and its glass buttons, so the blur exists only while the bar is shown or fading out.
  const [fadingOut, setFadingOut] = useState(false)
  if (scrolled !== fadingOut && (scrolled || !animate)) setFadingOut(scrolled)
  const blurred = scrolled || (fadingOut && animate)

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-30 pt-[env(safe-area-inset-top)]">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 -bottom-5 bg-bg/80 mask-[linear-gradient(to_bottom,black_calc(100%-20px),transparent)] ${
            blurred ? 'backdrop-blur-xl' : ''
          } ${fade} ${scrolled ? 'opacity-100' : 'opacity-0'}`}
          onTransitionEnd={() => !scrolled && setFadingOut(false)}
        />
        <div className="relative mx-auto grid h-14 max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3">
          <div className="flex min-w-0 items-center justify-start gap-2">{left}</div>
          <div
            className={`max-w-[50vw] truncate text-center text-[15px] font-semibold ${fade} sm:max-w-sm ${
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
