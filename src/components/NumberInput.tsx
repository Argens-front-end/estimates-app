import { useState } from 'react'
import { Input, type InputProps } from 'glisse'

type Props = Omit<InputProps, 'value' | 'defaultValue' | 'onValueChange'> & {
  value: number
  onChange: (value: number) => void
}

const parse = (text: string) => {
  const n = Number(text.replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

const display = (value: number) => (value === 0 ? '' : String(value).replace('.', ','))

/** Glass numeric field that accepts both "," and "." as decimal separator and keeps partial input like "1,". */
export function NumberInput({ value, onChange, onBlur, ...rest }: Props) {
  const [text, setText] = useState(display(value))

  if (parse(text) !== value) setText(display(value))

  return (
    <Input
      placeholder="0"
      enterKeyHint="next"
      {...rest}
      inputMode="decimal"
      value={text}
      onFocus={(e) => e.target.select()}
      onValueChange={(next) => {
        if (!/^-?[\d\s]*[.,]?\d*$/.test(next)) return
        setText(next)
        onChange(parse(next))
      }}
      onBlur={(e) => {
        setText(display(value))
        onBlur?.(e)
      }}
    />
  )
}
