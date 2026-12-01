import { useState } from 'react'
import type { Estimate, Project } from '../lib/types'
import { CURRENCIES } from '../lib/types'
import { currencyName, estimateTotal, formatMoney, formatNumber, plural, rowSum } from '../lib/money'
import { useNavigate } from 'react-router'
import { paths } from '../lib/router'
import { type ExportFormat, estimateDoc, exportDoc } from '../lib/exportDoc'
import { ExportSheet } from './ExportSheet'
import { Button, Combobox, Input, Menu } from 'glisse'
import { BackButton, NavBar } from './ui/NavBar'
import { ConfirmDialog } from './ui/ConfirmDialog'
import { SwipeRow } from './ui/SwipeRow'
import { BottomBar, TotalSummary } from './ui/BottomBar'
import { Cell, Group, Section } from './ui/Group'
import { ChevronRight, Copy, Plus, Share, Trash } from './ui/icons'

interface Props {
  estimate: Estimate
  projects: Project[]
  onChange: (estimate: Estimate) => void
  onDelete: (id: string) => void
  onDuplicate: (id: string) => Estimate | undefined
}

export function EstimateEditor({ estimate, projects, onChange, onDelete, onDuplicate }: Props) {
  const navigate = useNavigate()
  const [openSwipe, setOpenSwipe] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)

  const set = (patch: Partial<Estimate>) => onChange({ ...estimate, ...patch })

  const removeRow = (id: string) => set({ rows: estimate.rows.filter((r) => r.id !== id) })

  const runExport = async (format: ExportFormat) => {
    setExporting(true)
    try {
      await exportDoc(estimateDoc(estimate, project), format)
    } finally {
      setExporting(false)
    }
  }

  const project = projects.find((p) => p.id === estimate.projectId)
  const parentPath = project ? paths.project(project.id) : paths.list()

  const currencies: string[] = (CURRENCIES as readonly string[]).includes(estimate.currency)
    ? [...CURRENCIES]
    : [estimate.currency, ...CURRENCIES]

  return (
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+96px)]">
      <NavBar
        title={estimate.title || 'Без названия'}
        left={
          <BackButton label={project ? project.title || 'Объект' : 'Объекты'} onClick={() => void navigate(parentPath)} />
        }
        right={
          <Menu
            aria-label="Действия"
            items={[
              { label: 'Экспорт…', icon: <Share />, onSelect: () => setExportOpen(true) },
              {
                label: 'Дублировать',
                icon: <Copy />,
                onSelect: () => {
                  const copy = onDuplicate(estimate.id)
                  if (copy) void navigate(paths.estimate(copy.id))
                },
              },
              'separator',
              { label: 'Удалить смету', icon: <Trash />, destructive: true, onSelect: () => setConfirmDelete(true) },
            ]}
          />
        }
      />

      <Section>
        <Input
          aria-label="Название сметы"
          autoFocus={!estimate.title && estimate.rows.length === 0}
          size="lg"
          className="w-full"
          value={estimate.title}
          placeholder="Название сметы"
          enterKeyHint="done"
          onValueChange={(title) => set({ title })}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <div className="mt-2 flex items-center justify-between gap-3 pl-4">
          <span>Валюта</span>
          <Combobox
            aria-label="Валюта"
            placeholder="Код или название"
            className="min-w-0 flex-1 sm:max-w-72"
            value={estimate.currency}
            // Clearing the field to search shouldn't leave the estimate without a currency.
            onValueChange={(currency) => currency && set({ currency })}
            items={currencies.map((c) => ({ value: c, label: `${c} — ${currencyName(c)}` }))}
            empty="Валюта не найдена"
          />
        </div>
      </Section>

      <Group
        header={`Позиции${estimate.rows.length ? ` · ${estimate.rows.length}` : ''}`}
        footer={estimate.rows.length > 0 ? 'Нажмите на позицию, чтобы изменить её, или смахните влево, чтобы удалить.' : undefined}
      >
        {estimate.rows.map((row) => (
          <SwipeRow
            key={row.id}
            open={openSwipe === row.id}
            onOpenChange={(open) => setOpenSwipe(open ? row.id : null)}
            onClick={() => navigate(paths.row(estimate.id, row.id))}
            actions={[{ label: 'Удалить', icon: <Trash className="size-4" />, className: 'bg-red', onSelect: () => removeRow(row.id) }]}
          >
            <Cell className="cursor-pointer">
              <div className="min-w-0 flex-1">
                <div className={`line-clamp-2 ${row.name ? '' : 'text-label3'}`}>{row.name || 'Без названия'}</div>
                <div className="text-[12px] text-label2 tabular-nums">
                  {formatNumber(row.quantity)} {row.unit} × {formatMoney(row.price, estimate.currency)}
                </div>
              </div>
              <div className="shrink-0 text-right font-medium tabular-nums">{formatMoney(rowSum(row), estimate.currency)}</div>
              <ChevronRight className="h-3 w-[7px] shrink-0 text-label3" />
            </Cell>
          </SwipeRow>
        ))}
        <button
          type="button"
          onClick={() => navigate(paths.row(estimate.id, null))}
          className="block w-full text-left text-tint active:bg-card-pressed"
        >
          <Cell>
            <Plus className="size-4" />
            Добавить позицию
          </Cell>
        </button>
      </Group>

      <BottomBar
        summary={
          <TotalSummary
            caption={`Итого · ${estimate.rows.length} ${plural(estimate.rows.length, 'позиция', 'позиции', 'позиций')}`}
            total={formatMoney(estimateTotal(estimate), estimate.currency)}
          />
        }
      >
        <Button variant="filled" size="lg" icon={<Share />} loading={exporting} onClick={() => setExportOpen(true)}>
          Экспорт
        </Button>
      </BottomBar>

      <ExportSheet
        doc={exportOpen ? estimateDoc(estimate, project) : null}
        onClose={() => setExportOpen(false)}
        onExport={(format) => void runExport(format)}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Удалить «${estimate.title || 'Без названия'}»?`}
        message="Смета будет удалена без возможности восстановления."
        actions={[
          {
            label: 'Удалить',
            destructive: true,
            onSelect: () => {
              onDelete(estimate.id)
              navigate(parentPath)
            },
          },
        ]}
      />
    </div>
  )
}
