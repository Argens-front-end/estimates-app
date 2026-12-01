import { Combobox } from 'glisse'
import { CURRENCIES } from '../lib/types'
import { currencyName } from '../lib/money'

interface Props {
  value: string
  onChange: (currency: string) => void
  className?: string
}

/** Searchable currency field; a currency outside the preset list stays selectable. */
export function CurrencyCombobox({ value, onChange, className }: Props) {
  const currencies: string[] = (CURRENCIES as readonly string[]).includes(value) ? [...CURRENCIES] : [value, ...CURRENCIES]

  return (
    <Combobox
      aria-label="Валюта"
      placeholder="Код или название"
      className={className}
      value={value}
      // Clearing the field to search shouldn't leave the value without a currency.
      onValueChange={(currency) => currency && onChange(currency)}
      items={currencies.map((c) => ({ value: c, label: `${c} — ${currencyName(c)}` }))}
      empty="Валюта не найдена"
    />
  )
}
