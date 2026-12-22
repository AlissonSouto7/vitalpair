import { screen } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'

import { ResetPasswordPage } from './ResetPasswordPage'

import i18n from '@/i18n'
import { fail, path, recording } from '@/test/msw/api'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

describe('ResetPasswordPage', () => {
  async function type(user: ReturnType<typeof renderWithProviders>['user'], a: string, b: string) {
    await user.type(screen.getByLabelText(i18n.t('auth.password')), a)
    await user.type(screen.getByLabelText(i18n.t('auth.repeat')), b)
    await user.click(screen.getByRole('button', { name: i18n.t('auth.resetSave') }))
  }

  it('does not send two passwords that differ', async () => {
    const reset = recording('post', '/auth/reset-password')
    server.use(reset.handler)
    const { user } = renderWithProviders(<ResetPasswordPage />, {
      route: '/reset-password?token=abc',
    })

    await type(user, 'geladeira2026', 'geladeira2025')

    expect(await screen.findByText(i18n.t('auth.mismatch'))).toBeInTheDocument()
    expect(reset.calls).toEqual([])
  })

  it('offers a new link when the server says this one is spent', async () => {
    server.use(http.post(path('/auth/reset-password'), () => fail(401, 'Token inválido')))
    const { user } = renderWithProviders(<ResetPasswordPage />, {
      route: '/reset-password?token=gasto',
    })

    await type(user, 'geladeira2026', 'geladeira2026')

    expect(await screen.findByText(i18n.t('auth.resetExpired'))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: i18n.t('auth.askAnother') })).toBeInTheDocument()
  })

  it('says the same about a link that came without its token', () => {
    renderWithProviders(<ResetPasswordPage />, { route: '/reset-password' })

    expect(screen.getByText(i18n.t('auth.resetExpired'))).toBeInTheDocument()
  })
})
