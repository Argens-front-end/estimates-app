import { useState } from 'react'
import { Button, Input } from 'glisse'
import type { EstimateRow } from '../lib/types'
import { UNITS } from '../lib/types'
import { currencySymbol, formatMoney, rowSum } from '../lib/money'
import { newRow } from '../lib/storage'
import { useGoBack } from '../lib/router'
import { NumberInput } from './NumberInput'
import { NavBar } from './ui/NavBar'
import { Group, Section } from './ui/Group'
import { ArrowDown, ArrowUp, Trash } from './ui/icons'

interface Props {
  rows: EstimateRow[]
  currency: string
  /** `null` adds a new row. */
  rowId: string | null
  /** Where to go when closing if there is no in-app history. */
  backPath: string
  onChange: (rows: EstimateRow[]) => void
}

/** Full-screen page for adding or editing a single priced row (estimate row or invoice item). */
export function RowEditor({ rows, currency, rowId, backPath, onChange }: Props) {
  const isNew = rowId === null
  const existing = isNew ? undefined : rows.find((r) => r.id === rowId)
  const [draft, setDraft] = useState<EstimateRow>(() => existing ?? newRow())
  // Checked once so the form doesn't flash "not found" right after deleting the row.
  const [found] = useState(isNew || existing !== undefined)
  const set = (patch: Partial<EstimateRow>) => setDraft((d) => ({ ...d, ...patch }))
  const canSave = draft.name.trim().length > 0
  const isPresetUnit = (UNITS as readonly string[]).includes(draft.unit)
  const index = rows.findIndex((r) => r.id === draft.id)
  const canMoveUp = index > 0
  const canMoveDown = index >= 0 && index < rows.length - 1

  const goBack = useGoBack()
  const close = () => goBack(backPath)

  const save = () => {
    if (!canSave) return
    const row = { ...draft, name: draft.name.trim(), unit: draft.unit.trim() }
    onChange(rows.some((r) => r.id === row.id) ? rows.map((r) => (r.id === row.id ? row : r)) : [...rows, row])
    close()
  }

  const move = (delta: -1 | 1) => {
    const next = rows.map((r) => (r.id === draft.id ? draft : r))
    const j = index + delta
    if (index < 0 || j < 0 || j >= next.length) return
    ;[next[index], next[j]] = [next[j], next[index]]
    onChange(next)
  }

  const remove = () => {
    onChange(rows.filter((r) => r.id !== draft.id))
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
              placeholder="Работы или материалы"
              enterKeyHint="next"
              onChange={(e) => set({ name: e.target.value.replace(/\n/g, ' ') })}
              className="block w-full resize-none bg-transparent text-[15px] leading-snug outline-none"
            />
          </div>
        </Group>

        <Section
          header="Количество и цена"
          className="grid grid-cols-2 gap-2"
          footer={
            <span className="text-[15px] font-semibold text-label">
              Сумма: <span className="tabular-nums">{formatMoney(rowSum(draft), currency)}</span>
            </span>
          }
        >
          <NumberInput
            aria-label="Количество"
            size="lg"
            className="min-w-0 tabular-nums"
            value={draft.quantity}
            onChange={(quantity) => set({ quantity })}
            trailing={draft.unit || undefined}
          />
          <NumberInput
            aria-label="Цена за единицу"
            enterKeyHint="done"
            size="lg"
            className="min-w-0 tabular-nums"
            value={draft.price}
            onChange={(price) => set({ price })}
            trailing={`${currencySymbol(currency)}/ед.`}
          />
        </Section>

        <Section header="Единица измерения">
          <div className="flex flex-wrap gap-1.5">
            {UNITS.map((u) => (
              <Button
                key={u}
                size="md"
                variant={draft.unit === u ? 'filled' : 'glass'}
                aria-pressed={draft.unit === u}
                onClick={() => set({ unit: u })}
              >
                {u}
              </Button>
            ))}
          </div>
          <Input
            aria-label="Своя единица измерения"
            size="lg"
            className="mt-2 w-full"
            value={isPresetUnit ? '' : draft.unit}
            placeholder="Своя, напр. рулон"
            onValueChange={(unit) => set({ unit })}
          />
        </Section>

        {!isNew && (
          <>
            <Section className="grid grid-cols-2 gap-2">
              <Button size="lg" icon={<ArrowUp />} disabled={!canMoveUp} onClick={() => move(-1)}>
                Выше
              </Button>
              <Button size="lg" icon={<ArrowDown />} disabled={!canMoveDown} onClick={() => move(1)}>
                Ниже
              </Button>
            </Section>
            <Section>
              <Button destructive size="lg" icon={<Trash />} className="w-full" onClick={remove}>
                Удалить позицию
              </Button>
            </Section>
          </>
        )}
        <button type="submit" hidden />
      </form>
    </div>
  )
}
