import { useTranslation } from 'react-i18next'

import './tilt'

/**
 * How far along a sequence of questions somebody is: one dot per step, the current one bigger.
 *
 * Dots and not "3 of 9" text, because on a phone the text is what pushed the row onto two
 * lines. The words are still there for anyone who does not see the dots: the row is an image
 * named "Passo 3 de 9".
 */
export function StepDots({ step, total }: { step: number; total: number }) {
  const { t } = useTranslation()
  return (
    <span className="fr-dots" role="img" aria-label={t('fridge.stepOf', { step, total })}>
      {Array.from({ length: total }, (_, i) => (
        <i
          key={i}
          className={i + 1 < step ? 'fr-dot--done' : i + 1 === step ? 'fr-dot--now' : undefined}
        />
      ))}
    </span>
  )
}
