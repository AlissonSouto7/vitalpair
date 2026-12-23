import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { LandingPage } from './LandingPage'

import i18n from '@/i18n'
import { renderWithProviders } from '@/test/render'

afterEach(async () => {
  await i18n.changeLanguage('pt')
})

function board() {
  return screen.getByRole('group', { name: 'Exemplo de placar' })
}

describe('the example board', () => {
  it('scores the first meal of the day once, the way the app does', async () => {
    const { user } = renderWithProviders(<LandingPage />)
    const demo = within(board())

    expect(demo.getByRole('img', { name: 'Você, 40 pontos' })).toBeInTheDocument()

    await user.click(demo.getByRole('button', { name: /Registrei uma refeição/ }))
    expect(demo.getByRole('img', { name: 'Você, 50 pontos' })).toBeInTheDocument()

    // A second meal adds nothing: only the first log of the day scores.
    await user.click(demo.getByRole('button', { name: /Registrei uma refeição/ }))
    expect(demo.getByRole('img', { name: 'Você, 50 pontos' })).toBeInTheDocument()
    expect(demo.getByRole('button', { name: /Registrei uma refeição/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(demo.getByText('Ainda estou na frente.')).toBeInTheDocument()
  })

  it('lets the visitor pass the other person, and start over', async () => {
    const { user } = renderWithProviders(<LandingPage />)
    const demo = within(board())

    await user.click(demo.getByRole('button', { name: /Registrei uma refeição/ }))
    await user.click(demo.getByRole('button', { name: /Fiz um treino/ }))

    expect(demo.getByRole('img', { name: 'Você, 65 pontos' })).toBeInTheDocument()
    expect(demo.getByRole('img', { name: 'Outra pessoa, 55 pontos' })).toBeInTheDocument()
    expect(demo.getByText('Passou na frente. Amanhã eu treino mais cedo.')).toBeInTheDocument()

    await user.click(demo.getByRole('button', { name: 'Zerar o exemplo' }))
    expect(demo.getByRole('img', { name: 'Você, 40 pontos' })).toBeInTheDocument()
    expect(demo.queryByRole('button', { name: 'Zerar o exemplo' })).not.toBeInTheDocument()
  })
})

describe('the landing', () => {
  it('sends every sign-up to the sign-up screen and every sign-in to the login', () => {
    renderWithProviders(<LandingPage />)

    const signUps = screen.getAllByRole('link', { name: /Criar (conta|minha conta)/ })
    expect(signUps).toHaveLength(3)
    for (const link of signUps) expect(link).toHaveAttribute('href', '/register')

    for (const name of ['Entrar', 'Já tenho conta']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/login')
    }
  })

  it('promises nothing the app does not do', () => {
    // The old page promised a live scoreboard, a barcode reader, free meal photos and a
    // price, none of which existed. Its text is checked here so they do not come back.
    const { container } = renderWithProviders(<LandingPage />)
    const text = container.textContent ?? ''

    expect(text).not.toMatch(/ao vivo|tempo real|código de barras|R\$|seu par/i)
    expect(screen.getByText(/Ainda não está à venda/)).toBeInTheDocument()
  })

  it('states the points the backend awards', () => {
    renderWithProviders(<LandingPage />)
    const paper = within(
      screen.getByRole('heading', { name: 'Como se ganha ponto' }).parentElement!,
    )

    expect(paper.getByText('1ª refeição do dia').nextElementSibling).toHaveTextContent('10')
    expect(paper.getByText('1º treino do dia').nextElementSibling).toHaveTextContent('15')
    expect(paper.getByText('7 dias seguidos').nextElementSibling).toHaveTextContent('+50')
    expect(paper.getByText(/Desafio da semana/).nextElementSibling).toHaveTextContent('35 a 60')
  })

  it('switches language from the foot of the page', async () => {
    const { user } = renderWithProviders(<LandingPage />)

    await user.click(screen.getByRole('button', { name: 'English' }))

    expect(await screen.findByRole('link', { name: 'Sign up free' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
  })
})
