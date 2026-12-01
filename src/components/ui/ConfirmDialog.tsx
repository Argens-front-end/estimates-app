import { Button, Dialog } from 'glisse'

export interface DialogAction {
  label: string
  onSelect: () => void
  destructive?: boolean
}

interface Props {
  open: boolean
  onClose: () => void
  title: string
  message?: string
  actions: DialogAction[]
}

/** A glass alert asking one question; "Отменить" comes first, the given actions after it. */
export function ConfirmDialog({ open, onClose, title, message, actions }: Props) {
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={title}
      description={message}
      actions={
        <>
          <Button onClick={onClose}>Отменить</Button>
          {actions.map((a) => (
            <Button
              key={a.label}
              destructive={a.destructive}
              onClick={() => {
                onClose()
                a.onSelect()
              }}
            >
              {a.label}
            </Button>
          ))}
        </>
      }
    />
  )
}
