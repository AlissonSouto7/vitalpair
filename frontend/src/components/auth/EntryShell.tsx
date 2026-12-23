import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { FridgeSurface } from '../fridge/FridgeSurface'
import { Note } from '../fridge/Note'
import { Penguin } from '../fridge/Penguin'
import { Tape } from '../fridge/Tape'

import './entry.css'

/**
 * The fridge door every sign-in and sign-up screen opens on (docs/design/screens/auth.md).
 *
 * Two doors side by side: the left one says what the product is, the right one holds the
 * form, with a handle between them. Below 900 pixels of width the left door shrinks to its top
 * row (the way home and the name) and the form takes the rest, so the action is never below
 * the fold on a phone.
 *
 * Measured with a container query rather than a media query, so the layout follows the space
 * it actually has.
 *
 * @param inviterName who sent the invite the visitor came with; their note goes on the left door
 * @param penguin the penguin on the left door; off where the form side already has one
 */
export function EntryShell({
  inviterName,
  penguin = true,
  children,
}: {
  inviterName?: string | null
  penguin?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <FridgeSurface className="fr-entry">
      <div className="fr-entry-doors">
        <div className="fr-entry-side">
          <div className="fr-entry-top">
            <Link to="/" className="fr-link">
              {t('auth.brandBack')}
            </Link>
            <span className="fr-entry-wordmark">vitalpair</span>
          </div>
          <div className="fr-entry-big">
            <div className="fr-tapes">
              <Tape>{t('auth.brandTitle')}</Tape>
              <Tape>{t('auth.brandSub')}</Tape>
            </div>
            <p>{t('auth.brandText')}</p>
            {inviterName ? <InviteNote name={inviterName} /> : penguin && <Penguin />}
          </div>
        </div>
        <main className="fr-entry-side fr-entry-form">
          <div className="fr-entry-in">{children}</div>
        </main>
      </div>
    </FridgeSurface>
  )
}

/** The invite as a note in the inviter's colour, signed by them. */
export function InviteNote({ name, tilt = 1.5 }: { name: string; tilt?: number }) {
  const { t } = useTranslation()
  return (
    <Note tone="partner" signature={name} tilt={tilt}>
      <p>{t('auth.inviteNote')}</p>
    </Note>
  )
}

/** "Aceitando o convite de Alisson." in bold, then what happens next. */
export function AcceptingInvite({ name, rest }: { name: string | null; rest?: string }) {
  const { t } = useTranslation()
  return (
    <p className="fr-entry-hint">
      <b>{name ? t('auth.acceptingInvite', { name }) : t('auth.acceptingInviteAnon')}</b>
      {name && rest && <> {rest}</>}
    </p>
  )
}

/** The bottom of the form: the one action, and the way to the other screen under it. */
export function EntryFoot({ children }: { children: ReactNode }) {
  return <div className="fr-entry-foot">{children}</div>
}

/** "Já tem conta? Entrar". */
export function EntrySwitch({
  question,
  to,
  link,
}: {
  question: string
  to: string
  link: string
}) {
  return (
    <p className="fr-entry-small">
      {question}{' '}
      <Link to={to} className="fr-link">
        {link}
      </Link>
    </p>
  )
}
