import { useId, type AnimationEvent, type InputHTMLAttributes, type Ref } from 'react'

import './tilt'

/**
 * Typing, as on a label maker: the red tape names the field and what you type comes out on
 * the black tape beside it.
 *
 * The red tape is a real <label>, so the field has an accessible name. Without it a screen
 * reader would announce an unnamed box.
 *
 * `keepCase` prints what was typed as typed. The label maker's capitals suit a search or a
 * name, but an e-mail or a password is checked by looking at it, and "VOCE@EMAIL.COM" hides
 * the typo the person is looking for.
 *
 * The error sits under the field and is linked to it, so it is read with the field instead of
 * as loose text somewhere on the page. A `unit` ("kg", "cm") is printed at the end of the black
 * tape and linked the same way, so "68" is never read without its measure.
 *
 * Chrome, when filling from its suggestion list, writes the value without firing `input`, and
 * the form keeps the old one: a correct address under an "invalid e-mail" message. It does
 * start an animation (vp-autofilled, in index.css), and that is the signal used to pass the
 * value on.
 */
export function LabelField({
  label,
  onChange,
  error,
  unit,
  keepCase = false,
  ref,
  ...rest
}: Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'className' | 'id' | 'aria-invalid' | 'aria-describedby'
> & {
  label: string
  onChange: (value: string) => void
  /** Validation message for this field, already translated. */
  error?: string
  unit?: string
  keepCase?: boolean
  ref?: Ref<HTMLInputElement>
}) {
  const id = useId()
  const errorId = `${id}-error`
  const unitId = `${id}-unit`
  const describedBy = [unit && unitId, error && errorId].filter(Boolean).join(' ') || undefined

  function onAnimationStart(event: AnimationEvent<HTMLInputElement>) {
    if (event.animationName === 'vp-autofilled') onChange(event.currentTarget.value)
    rest.onAnimationStart?.(event)
  }

  return (
    <span className="fr-field-group">
      <span className={`fr-field${keepCase ? ' fr-field--as-typed' : ''}`}>
        <label htmlFor={id}>
          <span>{label}</span>
        </label>
        <input
          type="text"
          autoComplete="off"
          {...rest}
          ref={ref}
          id={id}
          onChange={(e) => onChange(e.target.value)}
          onAnimationStart={onAnimationStart}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {unit && (
          <span id={unitId} className="fr-field-unit">
            {unit}
          </span>
        )}
      </span>
      {error && (
        <span id={errorId} role="alert" className="fr-field-error">
          {error}
        </span>
      )}
    </span>
  )
}
