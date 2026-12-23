import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { GAME } from './facts'

import { LinedPaper } from '@/components/fridge/LinedPaper'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { LANGUAGES } from '@/i18n'

/** The bar that follows the page down: the sections on a wide screen, the way in on every screen. */
export function LandingHeader() {
  const { t } = useTranslation()
  return (
    <header className="fr-landing-head">
      <span className="fr-landing-wordmark">vitalpair</span>
      <nav className="fr-landing-nav" aria-label={t('landing.navLabel')}>
        <a href="#how" className="fr-link">
          {t('landing.navHow')}
        </a>
        <a href="#points" className="fr-link">
          {t('landing.navPoints')}
        </a>
        <a href="#price" className="fr-link">
          {t('landing.navPrice')}
        </a>
        <a href="#faq" className="fr-link">
          {t('landing.navFaq')}
        </a>
      </nav>
      <div className="fr-landing-acts">
        <Link to="/login" className="fr-link">
          {t('landing.login')}
        </Link>
        <PressButton to="/register">{t('landing.signUp')}</PressButton>
      </div>
    </header>
  )
}

export function HowItWorks() {
  const { t } = useTranslation()
  return (
    <Band id="how">
      <TapeTitle level={2}>
        <Tape>{t('landing.howTitle')}</Tape>
      </TapeTitle>
      <div className="fr-landing-cols3">
        <Note magnet="plate" tilt={-1.2}>
          <h3>{t('landing.howGoalTitle')}</h3>
          <p>{t('landing.howGoalText')}</p>
        </Note>
        <Note magnet="sneaker" tilt={0.9}>
          <h3>{t('landing.howLogTitle')}</h3>
          <p>{t('landing.howLogText')}</p>
        </Note>
        <Note magnet="lime" tilt={-0.6}>
          <h3>{t('landing.howStakeTitle')}</h3>
          <p>{t('landing.howStakeText')}</p>
        </Note>
      </div>
    </Band>
  )
}

export function Points() {
  const { t } = useTranslation()
  return (
    <Band id="points">
      <div className="fr-landing-cols2">
        <div className="fr-landing-say">
          <TapeTitle level={2}>
            <Tape>{t('landing.pointsTitle')}</Tape>
            <Tape>{t('landing.pointsSub')}</Tape>
          </TapeTitle>
          <p className="fr-landing-lede">{t('landing.pointsText')}</p>
        </div>
        <div>
          <LinedPaper
            title={t('landing.pointsPaper')}
            magnet="tile"
            tilt={-1.4}
            items={[
              { label: t('landing.pointsMeal'), value: String(GAME.mealPoints) },
              { label: t('landing.pointsWorkout'), value: String(GAME.workoutPoints) },
              {
                label: t('landing.pointsStreak', { days: GAME.streakDays }),
                value: `+${GAME.streakBonus}`,
              },
              {
                label: t('landing.pointsMission'),
                value: t('landing.pointsMissionValue', {
                  min: GAME.challengeMin,
                  max: GAME.challengeMax,
                }),
              },
            ]}
          />
          <p className="fr-landing-hint fr-landing-under">{t('landing.pointsWeight')}</p>
        </div>
      </div>
    </Band>
  )
}

export function Price() {
  const { t } = useTranslation()
  const free = t('landing.freeItems', { returnObjects: true }) as unknown as readonly string[]
  const paid = t('landing.paidItems', { returnObjects: true }) as unknown as readonly string[]
  return (
    <Band id="price">
      <TapeTitle level={2}>
        <Tape>{t('landing.priceTitle')}</Tape>
        <Tape>{t('landing.priceSub')}</Tape>
      </TapeTitle>
      <div className="fr-landing-cols2">
        <div>
          <LinedPaper
            title={t('landing.freeName')}
            magnet="tile"
            tilt={-1.2}
            items={free.map((label) => ({ label, value: '' }))}
          />
          <p className="fr-landing-hint fr-landing-under">{t('landing.freeNote')}</p>
        </div>
        <div>
          <LinedPaper
            title={t('landing.paidName')}
            magnet="lime"
            tilt={1.1}
            items={paid.map((label) => ({ label, value: '' }))}
          />
          <p className="fr-landing-hint fr-landing-under">{t('landing.paidNote')}</p>
        </div>
      </div>
    </Band>
  )
}

export function Faq() {
  const { t } = useTranslation()
  const items = t('landing.faq', { returnObjects: true }) as unknown as readonly {
    q: string
    a: string
  }[]
  return (
    <Band id="faq">
      <TapeTitle level={2}>
        <Tape>{t('landing.faqTitle')}</Tape>
      </TapeTitle>
      <dl className="fr-landing-faq">
        {items.map(({ q, a }) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
    </Band>
  )
}

export function Closing() {
  const { t } = useTranslation()
  return (
    <Band>
      <div className="fr-landing-end">
        <TapeTitle level={2}>
          <Tape>{t('landing.endTitle')}</Tape>
          <Tape>{t('landing.endSub')}</Tape>
        </TapeTitle>
        <PressButton to="/register">{t('landing.endCta')}</PressButton>
      </div>
    </Band>
  )
}

export function LandingFooter() {
  const { t, i18n } = useTranslation()
  return (
    <footer className="fr-landing-foot">
      <span>{t('landing.footerRights')}</span>
      <nav aria-label={t('landing.footerLanguage')} className="fr-landing-langs">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            type="button"
            lang={lang.code}
            className="fr-link"
            aria-pressed={i18n.resolvedLanguage === lang.code}
            onClick={() => void i18n.changeLanguage(lang.code)}
          >
            {lang.label}
          </button>
        ))}
      </nav>
      <div className="fr-landing-legal">
        <Link to="/privacy" className="fr-link">
          {t('landing.footerPrivacy')}
        </Link>
        <Link to="/terms" className="fr-link">
          {t('landing.footerTerms')}
        </Link>
        <Link to="/contact" className="fr-link">
          {t('landing.footerContact')}
        </Link>
      </div>
    </footer>
  )
}

function Band({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section id={id} className="fr-landing-band">
      <div className="fr-landing-wrap">{children}</div>
    </section>
  )
}
