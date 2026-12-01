import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { Estimate, Invoice, Project } from '../lib/types'
import { estimateTotal, formatMoney, plural } from '../lib/money'
import { type ExportFormat, exportDoc, invoiceDoc } from '../lib/exportDoc'
import { formatInvoiceTotal, invoiceLabel, resolveLines } from '../lib/invoice'
import { uid } from '../lib/storage'
import { paths } from '../lib/router'
import { ExportSheet } from './ExportSheet'
import { Button, Input, Menu } from 'glisse'
import { BackButton, NavBar } from './ui/NavBar'
import { ActionSheet } from './ui/Sheet'
import { ConfirmDialog } from './ui/ConfirmDialog'
import { SwipeRow } from './ui/SwipeRow'
import { BottomBar, TotalSummary } from './ui/BottomBar'
import { Cell, Group, Section } from './ui/Group'
import { ChevronRight, Plus, Share, Trash } from './ui/icons'

interface Props {
  invoice: Invoice
  project: Project | undefined
  /** Estimates of the invoice's project. */
  estimates: Estimate[]
  onChange: (invoice: Invoice) => void
  onDelete: (id: string) => void
}

export function InvoiceEditor({ invoice, project, estimates, onChange, onDelete }: Props) {
  const navigate = useNavigate()
  const [openSwipe, setOpenSwipe] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exporting, setExporting] = useState(false)

  const set = (patch: Partial<Invoice>) => onChange({ ...invoice, ...patch })
  const parentPath = paths.project(invoice.projectId, 'invoices')
  const lines = resolveLines(invoice, estimates)
  const linked = new Set(invoice.lines.flatMap((l) => (l.type === 'estimate' ? [l.estimateId] : [])))
  const available = estimates.filter((e) => !linked.has(e.id)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const addEstimate = (estimateId: string) =>
    set({ lines: [...invoice.lines, { id: uid(), type: 'estimate', estimateId }] })
  const removeLine = (id: string) => set({ lines: invoice.lines.filter((l) => l.id !== id) })

  const runExport = async (format: ExportFormat) => {
    setExporting(true)
    try {
      await exportDoc(invoiceDoc(invoice, estimates, project), format)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+96px)]">
      <NavBar
        title={invoiceLabel(invoice)}
        left={<BackButton label={project?.title || 'Объект'} onClick={() => void navigate(parentPath)} />}
        right={
          <Menu
            aria-label="Действия"
            items={[
              { label: 'Экспорт…', icon: <Share />, onSelect: () => setExportOpen(true) },
              'separator',
              { label: 'Удалить инвойс', icon: <Trash />, destructive: true, onSelect: () => setConfirmDelete(true) },
            ]}
          />
        }
      />

      <Section footer={`Номер инвойса: ${invoice.number || '—'}`}>
        <Input
          aria-label="Название инвойса"
          autoFocus={!invoice.title && invoice.lines.length === 0}
          size="lg"
          // Glisse caps inputs at 360px in unlayered CSS, which only an important utility overrides.
          className="w-full max-w-none!"
          value={invoice.title}
          placeholder="Название инвойса"
          enterKeyHint="done"
          onValueChange={(title) => set({ title })}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </Section>

      <Group
        header={`Строки${lines.length ? ` · ${lines.length}` : ''}`}
        footer={
          lines.length > 0
            ? 'Сумма строки «Смета» всегда равна текущему итогу сметы. Смахните строку влево, чтобы удалить её.'
            : undefined
        }
      >
        {lines.map(({ line, name, amount, currency, estimate, missing }) => (
          <SwipeRow
            key={line.id}
            open={openSwipe === line.id}
            onOpenChange={(open) => setOpenSwipe(open ? line.id : null)}
            onClick={() => {
              if (line.type === 'item') void navigate(paths.invoiceLine(invoice.id, line.id))
              else if (estimate) void navigate(paths.estimate(estimate.id))
            }}
            actions={[{ label: 'Удалить', icon: <Trash className="size-4" />, className: 'bg-red', onSelect: () => removeLine(line.id) }]}
          >
            <Cell className={missing ? '' : 'cursor-pointer'}>
              <div className="min-w-0 flex-1">
                <div className={`line-clamp-2 ${name && !missing ? '' : 'text-label3'}`}>
                  {line.type === 'estimate' && <LineTag>Смета</LineTag>}
                  {name || 'Без названия'}
                </div>
                {line.type === 'estimate' && (
                  <div className="text-[12px] text-label2 tabular-nums">
                    {estimate
                      ? `${estimate.rows.length} ${plural(estimate.rows.length, 'позиция', 'позиции', 'позиций')}`
                      : 'Смета была удалена из объекта'}
                  </div>
                )}
              </div>
              <div className="shrink-0 text-right font-medium tabular-nums">{missing ? '—' : formatMoney(amount, currency)}</div>
              {!missing && <ChevronRight className="h-3 w-[7px] shrink-0 text-label3" />}
            </Cell>
          </SwipeRow>
        ))}
        <button type="button" onClick={() => setPickerOpen(true)} className="block w-full text-left text-tint active:bg-card-pressed">
          <Cell>
            <Plus className="size-4" />
            Добавить смету
          </Cell>
        </button>
        <button
          type="button"
          onClick={() => navigate(paths.invoiceLine(invoice.id, null))}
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
            caption={`Итого · ${lines.length} ${plural(lines.length, 'строка', 'строки', 'строк')}`}
            total={formatInvoiceTotal(invoice, estimates)}
          />
        }
      >
        <Button variant="filled" size="lg" icon={<Share />} loading={exporting} onClick={() => setExportOpen(true)}>
          Экспорт
        </Button>
      </BottomBar>

      <ActionSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Добавить смету"
        message={
          estimates.length === 0
            ? 'В этом объекте пока нет смет.'
            : available.length === 0
              ? 'Все сметы объекта уже добавлены в инвойс.'
              : 'Сумма строки будет обновляться вместе со сметой.'
        }
        actions={available.map((e) => ({
          label: `${e.title || 'Без названия'} — ${formatMoney(estimateTotal(e), e.currency)}`,
          onSelect: () => addEstimate(e.id),
        }))}
      />

      <ExportSheet
        doc={exportOpen ? invoiceDoc(invoice, estimates, project) : null}
        onClose={() => setExportOpen(false)}
        onExport={(format) => void runExport(format)}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Удалить «${invoiceLabel(invoice)}»?`}
        message="Инвойс будет удалён без возможности восстановления. Сметы останутся в объекте."
        actions={[
          {
            label: 'Удалить',
            destructive: true,
            onSelect: () => {
              onDelete(invoice.id)
              void navigate(parentPath)
            },
          },
        ]}
      />
    </div>
  )
}

function LineTag({ children }: { children: string }) {
  return (
    <span className="mr-1.5 inline-block rounded-[4px] bg-tint/15 px-1 align-[1px] text-[10px] font-semibold text-tint uppercase">
      {children}
    </span>
  )
}
