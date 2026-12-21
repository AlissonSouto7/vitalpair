import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LinedPaper } from './LinedPaper'
import { Note } from './Note'
import { tilt } from './tilt'
import { Voucher } from './Voucher'

describe('tilt', () => {
  it('never lets a piece of paper lean more than three degrees', () => {
    // A regra da mão leve: torto o bastante pra parecer colado à mão, nunca a ponto de
    // cansar quem lê. É aplicada aqui, e não só escrita no guia, porque um -8 numa tela
    // nova passaria em revisão sem ninguém medir.
    expect(tilt(8)).toBe('3deg')
    expect(tilt(-12)).toBe('-3deg')
    expect(tilt(1.5)).toBe('1.5deg')
    expect(tilt(undefined)).toBe('0deg')
  })
})

describe('LinedPaper', () => {
  const items = [
    { label: 'arroz, feijão e frango', value: '620' },
    { label: 'banana com aveia', value: '221', fresh: true },
  ]

  it('is a list a screen reader can count', () => {
    render(<LinedPaper title="Comi hoje" items={items} />)

    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('heading', { name: 'Comi hoje' })).toBeInTheDocument()
  })

  it('writes the newest line in, so the eye finds what just changed', () => {
    render(<LinedPaper title="Comi hoje" items={items} />)

    expect(screen.getByText('banana com aveia').closest('li')).toHaveClass('fr-new')
    expect(screen.getByText('arroz, feijão e frango').closest('li')).not.toHaveClass('fr-new')
  })

  it('says something on an empty day instead of showing bare lines', () => {
    // Papel pautado vazio parece defeito. A primeira linha diz o que fazer.
    render(<LinedPaper title="Comi hoje" items={[]} empty="nada ainda" />)

    expect(screen.getByText('nada ainda')).toBeInTheDocument()
  })

  it('puts the total in pen, apart from the lines it adds up', () => {
    const { container } = render(
      <LinedPaper title="Comi hoje" items={items} total={['deu 841', 'cabem 824']} />,
    )

    expect(container.querySelector('.fr-sum')).toHaveTextContent('deu 841cabem 824')
  })
})

describe('Note', () => {
  it('tells whose note it is by colour and by who signed it', () => {
    // Amarelo é do par, rosa é seu, branco é da própria geladeira. A assinatura repete
    // a informação em texto, para quem não distingue as cores.
    const { container } = render(
      <Note tone="partner" signature="Leo, 18h20">
        Corri 5,2 km hoje.
      </Note>,
    )

    expect(container.firstElementChild).toHaveClass('fr-note--partner')
    expect(screen.getByText('Leo, 18h20').tagName).toBe('CITE')
  })

  it('keeps its lean inside the rule', () => {
    const { container } = render(<Note tilt={-9}>Exibido!</Note>)

    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--r')).toBe('-3deg')
  })
})

describe('Voucher', () => {
  it('states what is at stake in words', () => {
    render(<Voucher title="Vale um jantar" detail="pago por quem perder" />)

    expect(screen.getByText('Vale um jantar')).toBeInTheDocument()
    expect(screen.getByText('pago por quem perder')).toBeInTheDocument()
  })
})
