import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { GAME } from './facts'

import { MagnetNumber } from '@/components/fridge/MagnetNumber'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Sticker } from '@/components/fridge/Sticker'
import { Tape, TapeTitle } from '@/components/fridge/Tape'

/** Where the example board stands before the visitor touches it: day 12, a little behind. */
const DEMO = { day: 12, you: 40, other: 55 } as const

/**
 * The top of the landing: what the product is, the way in, and an example board to try.
 */
export function Hero() {
  const { t } = useTranslation()
  return (
    <div className="fr-landing-wrap">
      <section className="fr-landing-hero">
        <div className="fr-landing-say">
          <TapeTitle>
            <Tape>{t('landing.heroTitle')}</Tape>
            <Tape>{t('landing.heroSub')}</Tape>
          </TapeTitle>
          <p className="fr-landing-lede">{t('landing.heroText', { days: GAME.seasonDays })}</p>
          <div className="fr-landing-row">
            <PressButton to="/register">{t('landing.heroCta')}</PressButton>
            <Link to="/login" className="fr-link">
              {t('landing.heroHaveAccount')}
            </Link>
          </div>
          <p className="fr-landing-hint">{t('landing.heroFree')}</p>
        </div>
        <ScoreDemo />
      </section>
    </div>
  )
}

/**
 * A scoreboard the visitor can play with: logging lunch or a workout moves their magnets,
 * and a second log of the same kind adds nothing, which is the rule the backend applies.
 * Nothing moves until it is touched.
 */
function ScoreDemo() {
  const { t } = useTranslation()
  const [meal, setMeal] = useState(false)
  const [workout, setWorkout] = useState(false)

  const you = DEMO.you + (meal ? GAME.mealPoints : 0) + (workout ? GAME.workoutPoints : 0)
  const says =
    you > DEMO.other
      ? t('landing.demoSaysAhead')
      : meal || workout
        ? t('landing.demoSaysBehind')
        : t('landing.demoSaysStart')

  return (
    <div className="fr-landing-demo" role="group" aria-label={t('landing.demoLabel')}>
      <div className="fr-landing-row">
        <Tape tone="act">{t('landing.demoTry')}</Tape>
        <Tape>{t('landing.demoDay', { day: DEMO.day, days: GAME.seasonDays })}</Tape>
      </div>
      <div className="fr-landing-score" aria-live="polite">
        <div>
          <Tape>{t('landing.demoYou')}</Tape>
          <MagnetNumber
            value={you}
            label={t('landing.demoScore', { who: t('landing.demoYou'), n: you })}
          />
        </div>
        <span className="fr-landing-vs" aria-hidden="true">
          x
        </span>
        <div>
          <Tape>{t('landing.demoOther')}</Tape>
          <MagnetNumber
            value={DEMO.other}
            label={t('landing.demoScore', { who: t('landing.demoOther'), n: DEMO.other })}
            offset={2}
          />
        </div>
      </div>
      <p className="fr-landing-ask">{t('landing.demoAsk')}</p>
      <div className="fr-landing-row fr-landing-picks">
        <Sticker
          pressed={meal}
          tilt={-1}
          onClick={() => setMeal(true)}
          hint={
            meal
              ? t('landing.demoMealDone', { n: GAME.mealPoints })
              : t('landing.demoMealHint', { n: GAME.mealPoints })
          }
        >
          {t('landing.demoMeal')}
        </Sticker>
        <Sticker
          pressed={workout}
          tilt={1}
          onClick={() => setWorkout(true)}
          hint={
            workout
              ? t('landing.demoWorkoutDone', { n: GAME.workoutPoints })
              : t('landing.demoWorkoutHint', { n: GAME.workoutPoints })
          }
        >
          {t('landing.demoWorkout')}
        </Sticker>
      </div>
      <div aria-live="polite">
        <Note tone="partner" signature={t('landing.demoOther')} tilt={-1}>
          <p>{says}</p>
        </Note>
      </div>
      {(meal || workout) && (
        <button
          type="button"
          className="fr-link fr-landing-reset"
          onClick={() => {
            setMeal(false)
            setWorkout(false)
          }}
        >
          {t('landing.demoReset')}
        </button>
      )}
    </div>
  )
}
