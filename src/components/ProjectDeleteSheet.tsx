import type { Project } from '../lib/types'
import { plural } from '../lib/money'
import { ConfirmDialog } from './ui/ConfirmDialog'

interface Props {
  project: Project | null
  estimateCount: number
  invoiceCount: number
  onClose: () => void
  onDelete: (id: string) => void
}

export function ProjectDeleteSheet({ project, estimateCount, invoiceCount, onClose, onDelete }: Props) {
  const name = project?.title || 'Без названия'
  const contents = [
    estimateCount > 0 && `${estimateCount} ${plural(estimateCount, 'смета', 'сметы', 'смет')}`,
    invoiceCount > 0 && `${invoiceCount} ${plural(invoiceCount, 'инвойс', 'инвойса', 'инвойсов')}`,
  ].filter(Boolean)
  return (
    <ConfirmDialog
      open={project !== null}
      onClose={onClose}
      title={`Удалить «${name}»?`}
      message={
        contents.length > 0
          ? `Объект и всё, что в нём (${contents.join(', ')}), будут удалены без возможности восстановления.`
          : 'Объект будет удалён.'
      }
      actions={[
        {
          label: 'Удалить',
          destructive: true,
          onSelect: () => project && onDelete(project.id),
        },
      ]}
    />
  )
}
