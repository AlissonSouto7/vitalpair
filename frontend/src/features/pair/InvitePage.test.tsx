import { screen } from '@testing-library/react'
import { http } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'

import { InvitePage } from './InvitePage'

import i18n from '@/i18n'
import { useAuthStore } from '@/store/authStore'
import { fail, ok, path } from '@/test/msw/api'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

function open(route = '/invite/K7Q29FMX') {
  return renderWithProviders(
    <Routes>
      <Route path="/invite/:code" element={<InvitePage />} />
    </Routes>,
    { route },
  )
}

const preview = (full = false) =>
  http.get(path('/pair/invite/K7Q29FMX'), () =>
    ok({ inviterName: 'Alisson', relationshipType: 'DUO', full }),
  )

describe('InvitePage', () => {
  afterEach(() => {
    useAuthStore.setState({ accessToken: null })
  })

  it('says who sent the invite before anything else', async () => {
    // The invite has to make clear who sent it: the title and the note's signature.
    server.use(preview())
    open()

    expect(await screen.findByRole('heading', { name: /Alisson te convidou/ })).toBeInTheDocument()
    expect(screen.getByText('Alisson', { selector: 'cite' })).toBeInTheDocument()
  })

  it('carries the code to sign-up and to sign-in', async () => {
    server.use(preview())
    open()

    expect(
      await screen.findByRole('link', { name: i18n.t('auth.inviteAcceptCreate') }),
    ).toHaveAttribute('href', '/register?invite=K7Q29FMX')
    expect(
      screen.getByRole('link', {
        name: `${i18n.t('auth.inviteHaveAccount')} ${i18n.t('auth.inviteSignInAccept')}`,
      }),
    ).toHaveAttribute('href', '/login?invite=K7Q29FMX')
  })

  it('says the invite is used when the inviter already has a pair', async () => {
    server.use(preview(true))
    open()

    expect(
      await screen.findByText(i18n.t('auth.inviteFullText', { name: 'Alisson' })),
    ).toBeInTheDocument()
  })

  it('says the code is unknown when the server does not find it', async () => {
    server.use(http.get(path('/pair/invite/K7Q29FMX'), () => fail(404, 'Não encontrado')))
    open()

    expect(await screen.findByText(i18n.t('auth.inviteNotFoundText'))).toBeInTheDocument()
  })

  it('tells a person sent back from sign-in that joining did not go through', async () => {
    // afterSignIn sends people here with ?failed=1 instead of leaving them alone on the
    // dashboard.
    useAuthStore.setState({ accessToken: 'token' })
    server.use(preview())
    open('/invite/K7Q29FMX?failed=1')

    expect(await screen.findByText(i18n.t('auth.inviteJoinFailed'))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: i18n.t('auth.inviteAccept') })).toBeInTheDocument()
  })
})
