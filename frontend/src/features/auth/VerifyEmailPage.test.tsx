import { screen } from '@testing-library/react'
import { http } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { VerifyEmailPage } from './VerifyEmailPage'

import i18n from '@/i18n'
import { fail, ok, path } from '@/test/msw/api'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

/** A tela lê o token da query string, que é como o link do e-mail chega. */
function openWith(token: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/login" element={<p>tela de entrar</p>} />
      <Route path="/dashboard" element={<p>painel</p>} />
    </Routes>,
    { route: `/verify-email?token=${token}` },
  )
}

describe('VerifyEmailPage', () => {
  it('says it worked when the server confirms', async () => {
    /*
      A tela mostrava o erro com o servidor respondendo 200 e a conta já confirmada no banco:
      uma queryFn que resolve `undefined` é uma query falhada para o TanStack Query v5.
    */
    server.use(http.post(path('/auth/verify-email'), () => ok(null)))

    openWith('um-token-do-email')

    expect(await screen.findByText(i18n.t('auth.verifiedReady'))).toBeInTheDocument()
    expect(screen.queryByText(i18n.t('auth.verifyExpired'))).not.toBeInTheDocument()
  })

  it('leads to sign-in, because activating opens no session', async () => {
    // The button went to /dashboard, which without a session bounced the person to the
    // login screen without saying why.
    server.use(http.post(path('/auth/verify-email'), () => ok(null)))
    const { user } = openWith('um-token-do-email')

    await user.click(await screen.findByRole('button', { name: i18n.t('auth.signIn') }))

    expect(screen.getByText('tela de entrar')).toBeInTheDocument()
  })

  it('says the link is spent when the server refuses it', async () => {
    server.use(http.post(path('/auth/verify-email'), () => fail(401, 'Token inválido')))

    openWith('token-ja-gasto')

    expect(await screen.findByText(i18n.t('auth.verifyExpired'))).toBeInTheDocument()
  })

  it('does not call the server when the link came without a token', async () => {
    // Sem token não há o que confirmar, e uma chamada vazia gastaria uma tentativa de rate
    // limit para receber um 400 que a tela já sabe dar.
    const calls: string[] = []
    server.use(
      http.post(path('/auth/verify-email'), () => {
        calls.push('chamou')
        return ok(null)
      }),
    )

    openWith('')

    expect(await screen.findByText(i18n.t('auth.verifyExpired'))).toBeInTheDocument()
    expect(calls).toEqual([])
  })
})
