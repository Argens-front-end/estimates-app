import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Glass } from 'glisse'

/** Small glass HUD banner that hides itself after a few seconds. */
export function Toast({ message, onHide }: { message: string | null; onHide: () => void }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onHide, 3500)
    return () => clearTimeout(t)
  }, [message, onHide])

  if (!message) return null
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+64px)] z-60 flex justify-center px-6">
      <Glass
        variant="regular"
        role="status"
        className="pointer-events-auto max-w-sm animate-fade-in px-4 py-2.5 text-center text-[13px]"
        style={{ borderRadius: 18 }}
        onClick={onHide}
      >
        {message}
      </Glass>
    </div>,
    document.body,
  )
}
