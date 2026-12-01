import type { ReactNode } from 'react'
import { Glass } from 'glisse'

/**
 * Floating bottom bar, iOS 26 style: a glass capsule with a summary and, beside it, the screen's actions
 * (Glisse buttons, which are glass themselves). Respects the home indicator safe area.
 */
export function BottomBar({ summary, children }: { summary?: ReactNode; children?: ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)]">
      <div className="mx-auto flex max-w-2xl items-center gap-2 [&>*]:pointer-events-auto">
        {summary !== undefined && (
          <Glass className="min-w-0 flex-1 px-5 py-1.5" style={{ borderRadius: 999 }}>
            {summary}
          </Glass>
        )}
        {summary === undefined && <div className="flex-1" />}
        {children}
      </div>
    </div>
  )
}

/** Two-line total shown in a BottomBar: a small caption over a large amount. */
export function TotalSummary({ caption, total }: { caption: ReactNode; total: ReactNode }) {
  return (
    <>
      <div className="truncate text-[11px] text-label2">{caption}</div>
      <div className="truncate text-[18px] leading-6 font-bold tabular-nums">{total}</div>
    </>
  )
}
