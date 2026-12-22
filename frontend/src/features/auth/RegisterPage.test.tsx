import { screen, waitFor } from '@testing-library/react'
import { http } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { RegisterPage } from './RegisterPage'

import { takePendingInvite } from '@/features/pair/pendingInvite'
import i18n from '@/i18n'
import { ok, path, recording } from '@/test/msw/api'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

/** Creating an account, and what the screen says on the way. */
describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  async function fill(user: ReturnType<typeof renderWithProviders>['user'], password: string) {
    await user.type(screen.getByLabelText(i18n.t('auth.name')), 'Alisson')
    await user.type(screen.getByLabelText(i18n.t('auth.email')), 'voce@email.com')
    await user.type(screen.getByLabelText(i18n.t('auth.password')), password)
  }

  it('says what is missing from a short password, and nothing before anything is typed', async () => {
    const { user } = renderWithProviders(<RegisterPage />)
    const hint = document.querySelector('[aria-live="polite"]')!
    expect(hint).toHaveTextContent('')

    await user.type(screen.getByLabelText(i18n.t('auth.password')), 'abc12')

    expect(hint).toHaveTextContent(i18n.t('auth.strengthShort', { count: 3 }))
  })

  it('calls a long password with letters and numbers good', async () => {
    const { user } = renderWithProviders(<RegisterPage />)

    await user.type(screen.getByLabelText(i18n.t('auth.password')), 'geladeira2026')

    expect(screen.getByText(i18n.t('auth.strengthGood', { count: 13 }))).toBeInTheDocument()
  })

  it('shows e-mail and password as typed, not in label-maker capitals', () => {
    renderWithProviders(<RegisterPage />)

    for (const label of ['auth.email', 'auth.password'] as const) {
      expect(screen.getByLabelText(i18n.t(label)).closest('.fr-field')).toHaveClass(
        'fr-field--as-typed',
      )
    }
  })

  it('refuses to send a short password', async () => {
    const register = recording('post', '/auth/register')
    server.use(register.handler)
    const { user } = renderWithProviders(<RegisterPage />)

    await fill(user, 'abc12')
    await user.click(screen.getByRole('button', { name: i18n.t('auth.createAccount') }))

    expect(await screen.findByText(i18n.t('auth.passwordTooShort'))).toBeInTheDocument()
    expect(register.calls).toEqual([])
  })

  it('keeps the invite for the first sign-in and says whose it is', async () => {
    const register = recording('post', '/auth/register', () => ok(null, 202))
    server.use(
      register.handler,
      http.get(path('/pair/invite/K7Q29FMX'), () =>
        ok({ inviterName: 'Alisson', relationshipType: 'DUO', full: false }),
      ),
    )
    const { user } = renderWithProviders(<RegisterPage />, { route: '/register?invite=k7q29fmx' })

    await fill(user, 'geladeira2026')
    await user.click(screen.getByRole('button', { name: i18n.t('auth.createAccount') }))

    expect(await screen.findByText(i18n.t('auth.checkTitle'))).toBeInTheDocument()
    expect(
      screen.getByText(i18n.t('auth.checkInvite', { name: 'Alisson' }), { exact: false }),
    ).toBeInTheDocument()
    expect(register.calls).toEqual([
      { name: 'Alisson', email: 'voce@email.com', password: 'geladeira2026' },
    ])
    expect(takePendingInvite('voce@email.com')).toBe('K7Q29FMX')
  })

  it('goes back to the filled form to fix the address', async () => {
    server.use(recording('post', '/auth/register', () => ok(null, 202)).handler)
    const { user } = renderWithProviders(<RegisterPage />)

    await fill(user, 'geladeira2026')
    await user.click(screen.getByRole('button', { name: i18n.t('auth.createAccount') }))
    await user.click(await screen.findByRole('button', { name: i18n.t('auth.fixEmail') }))

    await waitFor(() =>
      expect(screen.getByLabelText(i18n.t('auth.email'))).toHaveValue('voce@email.com'),
    )
  })
})
