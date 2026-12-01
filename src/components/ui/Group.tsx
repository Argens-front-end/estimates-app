import type { ReactNode } from 'react'

/** Inset grouped section (iOS Settings style). */
export function Group({ header, footer, children }: { header?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <section className="mx-auto mt-5 max-w-2xl px-3 first:mt-1.5">
      {header && <SectionHeader>{header}</SectionHeader>}
      <div className="overflow-hidden rounded-[22px] bg-card [&>:last-child_.cell-sep]:border-b-0">{children}</div>
      {footer && <SectionFooter>{footer}</SectionFooter>}
    </section>
  )
}

/** Content wrapper for a row inside a Group; draws the inset separator except on the last row. */
export function Cell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="pl-4">
      <div
        className={`cell-sep flex min-h-11 items-center gap-2.5 border-b-[0.5px] border-sep py-2 pr-4 ${className}`}
      >
        {children}
      </div>
    </div>
  )
}

/** Section without a card, for Glisse controls (inputs, buttons) that bring their own glass. */
export function Section({
  header,
  footer,
  className = '',
  children,
}: {
  header?: ReactNode
  footer?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className="mx-auto mt-5 max-w-2xl px-3 first:mt-1.5">
      {header && <SectionHeader>{header}</SectionHeader>}
      <div className={className}>{children}</div>
      {footer && <SectionFooter>{footer}</SectionFooter>}
    </section>
  )
}

function SectionHeader({ children }: { children: ReactNode }) {
  return <div className="px-4 pb-1.5 text-[12px] font-medium text-label2">{children}</div>
}

function SectionFooter({ children }: { children: ReactNode }) {
  return <div className="px-4 pt-1.5 text-[12px] text-label2">{children}</div>
}
