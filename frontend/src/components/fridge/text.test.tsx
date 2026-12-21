import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MagnetNumber } from './MagnetNumber'
import { Tape, TapeTitle } from './Tape'

describe('Tape', () => {
  it('says the situation as the heading of the screen', () => {
    // A fita é sempre o título da tela: quem usa leitor de tela precisa ouvir a situação
    // primeiro, como quem olha a porta lê a fita antes de tudo.
    render(
      <TapeTitle>
        <Tape>Leo está 15 pontos na frente</Tape>
        <Tape tone="act">um treino hoje empata</Tape>
      </TapeTitle>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Leo está 15 pontos na frente. um treino hoje empata',
    )
  })

  it('reads the two lines as two sentences, not one run-on line', () => {
    // As fitas são dois pedaços de papel, mas o leitor de tela juntaria "frente" com "um"
    // numa frase só. O separador visualmente escondido é o que dá a pausa.
    const { container } = render(
      <TapeTitle>
        <Tape>primeira</Tape>
        <Tape tone="act">segunda</Tape>
      </TapeTitle>,
    )

    expect(container.querySelector('.fr-sr')).toHaveTextContent('.')
  })

  it('uses a lower heading level when the screen already has one', () => {
    render(
      <TapeTitle level={2}>
        <Tape>caixa de peças</Tape>
      </TapeTitle>,
    )

    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  })

  it('has one colour per meaning: fact, action and celebration', () => {
    const { container } = render(
      <>
        <Tape>fato</Tape>
        <Tape tone="act">ação</Tape>
        <Tape tone="cheer">comemora</Tape>
      </>,
    )
    const [fact, act, cheer] = container.querySelectorAll('.fr-tape')

    expect(fact).not.toHaveClass('fr-tape--act', 'fr-tape--cheer')
    expect(act).toHaveClass('fr-tape--act')
    expect(cheer).toHaveClass('fr-tape--cheer')
  })
})

describe('MagnetNumber', () => {
  it('is read as one number, not as separate magnets', () => {
    // Cada algarismo é um ímã de plástico, mas "um, quatro, cinco" não é o placar. O
    // leitor de tela ouve o rótulo inteiro e nenhum ímã solto.
    render(<MagnetNumber value={145} label="Você, 145 pontos" />)

    expect(screen.getByRole('img', { name: 'Você, 145 pontos' })).toBeInTheDocument()
    expect(screen.getByRole('img').querySelectorAll('[aria-hidden="true"]')).toHaveLength(3)
  })

  it('falls back to the number itself as its name', () => {
    render(<MagnetNumber value={160} />)

    expect(screen.getByRole('img', { name: '160' })).toBeInTheDocument()
  })

  it('never shows a negative or a fraction, because points are neither', () => {
    // Pontos são contados, não medidos. Um -3 ou um 12,5 aqui seria um defeito vindo de
    // quem chamou, e um ímã de sinal de menos não existe na geladeira de ninguém.
    render(<MagnetNumber value={-3.6} />)

    expect(screen.getByRole('img', { name: '0' })).toBeInTheDocument()
  })
})
