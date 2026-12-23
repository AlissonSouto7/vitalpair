import { Fragment, useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { FridgeSurface } from '@/components/fridge/FridgeSurface'
import { StepDots } from '@/components/fridge/StepDots'

import './onboarding.css'

/**
 * The door every onboarding screen hangs on: the name, how far along the person is, and a way
 * out. The old flow had no way out at all; closing the tab was the only exit.
 *
 * When the screen changes, focus moves to its title, so a screen reader announces the new
 * question instead of staying on a button that no longer exists.
 */
export function OnboardingShell({
  stepKey,
  step,
  total,
  onExit,
  children,
}: {
  stepKey: string
  step: number
  total: number
  onExit: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  const col = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const title = col.current?.querySelector<HTMLElement>('h1')
    if (!title) return
    title.tabIndex = -1
    title.focus()
  }, [stepKey])

  return (
    <FridgeSurface className="fr-onb">
      <div className="fr-onb-col" ref={col}>
        <div className="fr-onb-top">
          <span className="fr-onb-wordmark">vitalpair</span>
          <StepDots step={step} total={total} />
          <button type="button" className="fr-link" onClick={onExit}>
            {t('onboarding.exit')}
          </button>
        </div>
        {/* Keyed by screen: two screens with a typed answer would otherwise share one input,
            and what was typed on one showed up on the next. */}
        <Fragment key={stepKey}>{children}</Fragment>
      </div>
    </FridgeSurface>
  )
}

/** One screen: its question, and the action pinned to the bottom. Enter submits it. */
export function StepForm({ onSubmit, children }: { onSubmit?: () => void; children: ReactNode }) {
  return (
    <form
      className="fr-onb-step"
      noValidate
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        onSubmit?.()
      }}
    >
      {children}
    </form>
  )
}

export function StepFoot({ onBack, children }: { onBack?: () => void; children: ReactNode }) {
  const { t } = useTranslation()
  if (!onBack) return <div className="fr-onb-foot">{children}</div>
  return (
    <div className="fr-onb-foot">
      <div className="fr-onb-footrow">
        <button type="button" className="fr-link" onClick={onBack}>
          {t('onboarding.back')}
        </button>
        <div className="fr-onb-act">{children}</div>
      </div>
    </div>
  )
}

export function TapToGo() {
  const { t } = useTranslation()
  return <p className="fr-onb-small">{t('onboarding.tapToGo')}</p>
}
