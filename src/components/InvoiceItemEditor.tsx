import { useState } from 'react'
import { Button } from 'glisse'
import type { Invoice, InvoiceItemLine } from '../lib/types'
import { currencySymbol } from '../lib/money'
import { uid } from '../lib/storage'
import { paths, useGoBack } from '../lib/router'
import { NumberInput } from './NumberInput'
import { CurrencyCombobox } from './CurrencyCombobox'
import { NavBar } from './ui/NavBar'
import { Group, Section } from './ui/Group'
import { Trash } from './ui/icons'

interface Props {
  invoice: Invoice
  /** `null` adds a new item. */
  lineId: string | null
  onChange: (invoice: Invoice) => void
}

/** Full-screen page for adding or editing an invoice item: a name, an amount and its currency. */
export function InvoiceItemEditor({ invoice, lineId, onChange }: Props) {
  const isNew = lineId === null
  const existing = invoice.lines.find((l): l is InvoiceItemLine => l.type === 'item' && l.id === lineId)
  const [draft, setDraft] = useState<InvoiceItemLine>(() => existing ?? { id: uid(), type: 'item', name: '', amount: 0 })
  // Checked once so the form doesn't flash "not found" right after deleting the line.
  const [found] = useState(isNew || existing !== undefined)
  const canSave = draft.name.trim().length > 0
  const currency = draft.currency ?? invoice.currency

  const goBack = useGoBack()
  const close = () => goBack(paths.invoice(invoice.id))

  const save = () => {
    if (!canSave) return
    const line = { ...draft, name: draft.name.trim(), currency }
    onChange({
      ...invoice,
      lines: invoice.lines.some((l) => l.id === line.id)
        ? invoice.lines.map((l) => (l.id === line.id ? line : l))
        : [...invoice.lines, line],
    })
    close()
  }

  const remove = () => {
    onChange({ ...invoice, lines: invoice.lines.filter((l) => l.id !== draft.id) })
    close()
  }

  if (!found) {
    return (
      <>
        <NavBar
          left={
            <Button size="lg" onClick={close}>
              Назад
            </Button>
          }
        />
        <p className="pt-24 text-center text-label2">Позиция не найдена</p>
      </>
    )
  }

  return (
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <NavBar
        title={isNew ? 'Новая позиция' : 'Позиция'}
        left={
          <Button size="lg" onClick={close}>
            Отменить
          </Button>
        }
        right={
          <Button variant="filled" size="lg" disabled={!canSave} onClick={save}>
            {isNew ? 'Добавить' : 'Готово'}
          </Button>
        }
      />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <Group header="Наименование">
          <div className="px-4 py-2.5">
            <textarea
              autoFocus={isNew}
              rows={2}
              value={draft.name}
              placeholder="Например, доставка материалов"
              enterKeyHint="next"
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value.replace(/\n/g, ' ') }))}
              className="block w-full resize-none bg-transparent text-[15px] leading-snug outline-none"
            />
          </div>
        </Group>

        <Section header="Сумма и валюта">
          <NumberInput
            aria-label="Сумма"
            enterKeyHint="done"
            size="lg"
            className="w-full font-semibold tabular-nums"
            value={draft.amount}
            onChange={(amount) => setDraft((d) => ({ ...d, amount }))}
            trailing={currencySymbol(currency)}
          />
          <div
            className="mt-2 flex items-center justify-between gap-3 pl-4"
            // Enter picks a currency; with nothing matching it shouldn't save the item with the previous one.
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
          >
            <span>Валюта</span>
            <CurrencyCombobox
              className="min-w-0 flex-1 sm:max-w-72"
              value={currency}
              onChange={(currency) => setDraft((d) => ({ ...d, currency }))}
            />
          </div>
        </Section>

        {!isNew && (
          <Section>
            <Button destructive size="lg" icon={<Trash />} className="w-full" onClick={remove}>
              Удалить позицию
            </Button>
          </Section>
        )}
        <button type="submit" hidden />
      </form>
    </div>
  )
}
