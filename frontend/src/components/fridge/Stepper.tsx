import { useTranslation } from 'react-i18next'

import './tilt'

/**
 * An amount in the measure people use at home: "1 concha", "2 conchas".
 *
 * Grams appear only for whoever asks for them, on another control. Stops at `min` (one by
 * default: zero portions is not a portion, it is deciding not to log, and that is what
 * closing is for) and at `max`. The amount is announced politely, so whoever cannot see it
 * change still hears it.
 *
 * @param unit the measure in singular and plural, already translated
 */
export function Stepper({
  value,
  onChange,
  unit,
  min = 1,
  max = 12,
}: {
  value: number
  onChange: (value: number) => void
  unit: [one: string, many: string]
  min?: number
  max?: number
}) {
  const { t } = useTranslation()
  return (
    <span className="fr-step">
      <button
        type="button"
        aria-label={t('fridge.less')}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <output aria-live="polite">{`${value} ${value === 1 ? unit[0] : unit[1]}`}</output>
      <button
        type="button"
        aria-label={t('fridge.more')}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        +
      </button>
    </span>
  )
}
