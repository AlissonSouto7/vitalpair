import { useId, type InputHTMLAttributes } from 'react'

import './tilt'

/**
 * Typing, as on a label maker: the red tape names the field and what you type comes out on
 * the black tape beside it.
 *
 * The red tape is a real <label>, so the field has an accessible name. Without it a screen
 * reader would announce an unnamed box.
 */
export function LabelField({
  label,
  onChange,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'className' | 'id'> & {
  label: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <span className="fr-field">
      <label htmlFor={id}>
        <span>{label}</span>
      </label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </span>
  )
}
