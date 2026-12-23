import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { LoginPage } from './LoginPage'

import { savePendingInvite } from '@/features/pair/pendingInvite'
import i18n from '@/i18n'
import { fail, ok, path, recording } from '@/test/msw/api'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

const TOKEN = { accessToken: 'token', userId: 'u1' }

/** Fills the form and presses Entrar. */
async function signIn(user: ReturnType<typeof userEvent.setup>, email = 'voce@email.com') {
  await user.type(screen.getByLabelText(i18n.t('auth.email')), email)
  await user.type(screen.getByLabelText(i18n.t('auth.password')), 'geladeira2026')
  await user.click(screen.getByRole('button', { name: i18n.t('auth.signIn') }))
}

describe('LoginPage', () => {
  it('clears the e-mail error as soon as the field holds a valid address', async () => {
    /*
      O erro ficava na tela por cima de um e-mail correto.

      Ao escolher um endereço na lista de sugestões, o Chrome escreve o valor no campo sem
      disparar `input`, então o formulário continua com o valor antigo e com o erro que ele
      gerou. O que o navegador dispara é a animação do `:-webkit-autofill`, e o TextField
      escuta essa animação para reenviar o valor ao formulário.
    */
    const user = userEvent.setup()
    renderWithProviders(<LoginPage />)

    const email = screen.getByLabelText(i18n.t('auth.email'))
    await user.type(email, 'nao-e-email')
    await user.tab()

    expect(await screen.findByText(i18n.t('auth.invalidEmail'))).toBeInTheDocument()

    /*
      O caso real, medido no Chrome em 16/09/2026: ao escolher um endereço na lista de
      sugestões ele escreve o valor e **não** dispara `input`. O formulário fica com o valor
      antigo, e a mensagem continua embaixo de um e-mail correto.

      Disparar `input` aqui não reproduziria nada: com o evento o erro já sumia sozinho
      antes da correção. O que o navegador dispara é a animação do `:-webkit-autofill`, e é
      só ela que o TextField tem para se guiar.
    */
    // O setter nativo, e não `email.value = ...`: o React sobrescreve a propriedade no
    // elemento para detectar mudanças, e escrever nela direto não altera o valor real. A
    // regra alerta sobre `this` perdido ao separar um método do objeto; aqui ele é passado
    // de propósito pelo `.call` logo abaixo.
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    act(() => {
      setter.call(email, 'alisson@vitalpair.app')
      // O jsdom não implementa AnimationEvent, então o evento é montado à mão com a única
      // propriedade que o componente lê.
      const autofilled = new Event('animationstart', { bubbles: true })
      Object.defineProperty(autofilled, 'animationName', { value: 'vp-autofilled' })
      email.dispatchEvent(autofilled)
    })

    await waitFor(() => {
      expect(screen.queryByText(i18n.t('auth.invalidEmail'))).not.toBeInTheDocument()
    })
  })

  it('still refuses to submit an address that is not one', async () => {
    // A outra metade: a revalidação não pode ter afrouxado a regra.
    const user = userEvent.setup()
    renderWithProviders(<LoginPage />)

    await user.type(screen.getByLabelText(i18n.t('auth.email')), 'nao-e-email')
    await user.type(screen.getByLabelText(i18n.t('auth.password')), 'algumaSenha1')
    await user.click(screen.getByRole('button', { name: i18n.t('auth.signIn') }))

    expect(await screen.findByText(i18n.t('auth.invalidEmail'))).toBeInTheDocument()
  })

  describe('when signing in fails', () => {
    it('offers the activation link again to an address that was never activated', async () => {
      // 403: the password is right, the address is not activated. Sending the person to
      // reset a working password would be wrong.
      server.use(http.post(path('/auth/login'), () => fail(403, 'E-mail não confirmado')))
      const resend = recording('post', '/auth/resend-verification')
      server.use(resend.handler)
      const { user } = renderWithProviders(<LoginPage />)

      await signIn(user)
      expect(await screen.findByText(i18n.t('auth.unverified'))).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: i18n.t('auth.sendLink') }))

      await waitFor(() => expect(resend.calls).toEqual([{ email: 'voce@email.com' }]))
    })

    it('counts down the wait the server asked for, with the button off meanwhile', async () => {
      server.use(
        http.post(path('/auth/login'), () =>
          HttpResponse.json(
            { success: false, message: 'Muitas tentativas', data: { status: 429 } },
            { status: 429, headers: { 'Retry-After': '42' } },
          ),
        ),
      )
      const { user } = renderWithProviders(<LoginPage />)

      await signIn(user)

      expect(await screen.findByText(i18n.t('auth.throttled'))).toBeInTheDocument()
      const button = screen.getByRole('button', { name: /0:4[12]/ })
      expect(button).toBeDisabled()
    })

    it('says the e-mail and password do not match on a 401', async () => {
      server.use(http.post(path('/auth/login'), () => fail(401, 'Credenciais inválidas')))
      const { user } = renderWithProviders(<LoginPage />)

      await signIn(user)

      expect(await screen.findByText(i18n.t('auth.errorLogin'))).toBeInTheDocument()
    })
  })

  describe('with an invite', () => {
    beforeEach(() => {
      localStorage.clear()
    })

    it('joins the pair from the invite link once signed in', async () => {
      const join = recording('post', '/pair/join/K7Q29FMX', () => ok({ id: 'p1' }))
      server.use(
        http.post(path('/auth/login'), () => ok(TOKEN)),
        http.post(path('/auth/refresh'), () => ok(TOKEN)),
        http.get(path('/pair/invite/K7Q29FMX'), () =>
          ok({ inviterName: 'Alisson', relationshipType: 'DUO', full: false }),
        ),
        join.handler,
      )
      const { user } = renderWithProviders(<LoginPage />, { route: '/login?invite=K7Q29FMX' })

      expect(
        await screen.findByText(i18n.t('auth.acceptingInvite', { name: 'Alisson' })),
      ).toBeInTheDocument()
      await signIn(user)

      await waitFor(() => expect(join.calls).toHaveLength(1))
    })

    it('uses the code kept at registration, for the address that registered', async () => {
      // The activation-link path: the person comes back without ?invite=, and the code kept
      // at registration is what puts them in the pair.
      savePendingInvite('K7Q29FMX', 'voce@email.com')
      const join = recording('post', '/pair/join/K7Q29FMX', () => ok({ id: 'p1' }))
      server.use(
        http.post(path('/auth/login'), () => ok(TOKEN)),
        http.post(path('/auth/refresh'), () => ok(TOKEN)),
        join.handler,
      )
      const { user } = renderWithProviders(<LoginPage />, { route: '/login' })

      await signIn(user)

      await waitFor(() => expect(join.calls).toHaveLength(1))
    })
  })
})
