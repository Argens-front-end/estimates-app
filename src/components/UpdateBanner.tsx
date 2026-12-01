import { createPortal } from 'react-dom'
import { Button, Glass } from 'glisse'
import { useAppUpdate } from '../lib/pwa'

export function UpdateBanner() {
  const { updateAvailable, applyUpdate } = useAppUpdate()
  if (!updateAvailable) return null

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+64px)] z-40 flex justify-center px-3">
      <Glass
        variant="regular"
        role="status"
        className="pointer-events-auto flex animate-fade-in items-center gap-3 py-1.5 pr-1.5 pl-4 text-[13px]"
        style={{ borderRadius: 999 }}
      >
        Доступна новая версия
        <Button variant="filled" size="sm" onClick={applyUpdate}>
          Обновить
        </Button>
      </Glass>
    </div>,
    document.body,
  )
}
