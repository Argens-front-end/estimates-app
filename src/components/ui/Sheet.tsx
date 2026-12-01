import type { ReactNode } from 'react'
import { Button, Sheet } from 'glisse'

export interface SheetAction {
  label: string
  onSelect: () => void
  destructive?: boolean
  icon?: ReactNode
}

interface ActionSheetProps {
  open: boolean
  onClose: () => void
  title: string
  message?: string
  actions: SheetAction[]
}

/** A glass sheet from the bottom edge with a stack of choices; closes before running the chosen one. */
export function ActionSheet({ open, onClose, title, message, actions }: ActionSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()} title={title} closeButton>
      <div className="flex flex-col gap-2 px-4 pt-1 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        {message && <p className="px-1 pb-1 text-center text-[13px] text-label2">{message}</p>}
        {actions.map((a) => (
          <Button
            key={a.label}
            size="lg"
            icon={a.icon}
            destructive={a.destructive}
            className="w-full"
            onClick={() => {
              onClose()
              a.onSelect()
            }}
          >
            <span className="truncate">{a.label}</span>
          </Button>
        ))}
      </div>
    </Sheet>
  )
}
