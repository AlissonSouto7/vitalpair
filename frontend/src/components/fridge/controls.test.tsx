import { screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { HangTag } from './HangTag'
import { LabelField } from './LabelField'
import { PressButton } from './PressButton'
import { Stepper } from './Stepper'
import { Sticker } from './Sticker'

import { renderWithProviders } from '@/test/render'

describe('PressButton', () => {
  it('never submits a form by accident', () => {
    renderWithProviders(<PressButton>Comi</PressButton>)

    expect(screen.getByRole('button', { name: 'Comi' })).toHaveAttribute('type', 'button')
  })

  it('does nothing when switched off', async () => {
    const onClick = vi.fn()
    const { user } = renderWithProviders(
      <PressButton disabled onClick={onClick}>
        Comi
      </PressButton>,
    )

    await user.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('Sticker', () => {
  it('says whether it is the chosen one', async () => {
    function Choice() {
      const [on, setOn] = useState(false)
      return (
        <Sticker pressed={on} onClick={() => setOn(!on)}>
          Mandou bem
        </Sticker>
      )
    }
    const { user } = renderWithProviders(<Choice />)
    const sticker = screen.getByRole('button', { name: 'Mandou bem' })

    expect(sticker).toHaveAttribute('aria-pressed', 'false')
    await user.click(sticker)
    expect(sticker).toHaveAttribute('aria-pressed', 'true')
  })

  it('is a plain button when it is not a choice', () => {
    renderWithProviders(<Sticker>Exibido</Sticker>)

    expect(screen.getByRole('button', { name: 'Exibido' })).not.toHaveAttribute('aria-pressed')
  })
})

describe('HangTag', () => {
  it('is a real button, reachable with the keyboard', async () => {
    const onClick = vi.fn()
    const { user } = renderWithProviders(<HangTag onClick={onClick}>Abrir a porta</HangTag>)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Abrir a porta' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledOnce()
  })
})

describe('LabelField', () => {
  it('is named by the tape printed beside it', async () => {
    // O rótulo é a fita vermelha. Ele precisa nomear o campo de verdade, senão o leitor
    // de tela anuncia uma caixa sem nome.
    const onChange = vi.fn()
    const { user } = renderWithProviders(<LabelField label="procurar" onChange={onChange} />)

    await user.type(screen.getByRole('textbox', { name: 'procurar' }), 'ovo')

    expect(onChange).toHaveBeenLastCalledWith('ovo')
  })
})

describe('Stepper', () => {
  function Portions({ start = 1, max = 3 }: { start?: number; max?: number }) {
    const [n, setN] = useState(start)
    return <Stepper value={n} max={max} unit={['concha', 'conchas']} onChange={setN} />
  }

  it('counts in the measure people use at home, singular and plural', async () => {
    const { user } = renderWithProviders(<Portions />)

    expect(screen.getByText('1 concha')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mais' }))
    expect(screen.getByText('2 conchas')).toBeInTheDocument()
  })

  it('stops at the edges instead of going to zero or past the limit', async () => {
    // Zero conchas não é uma porção: é desistir de registrar, e para isso existe fechar.
    const { user } = renderWithProviders(<Portions start={3} max={3} />)

    expect(screen.getByRole('button', { name: 'Mais' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Menos' }))
    await user.click(screen.getByRole('button', { name: 'Menos' }))
    expect(screen.getByText('1 concha')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menos' })).toBeDisabled()
  })

  it('announces the new amount to whoever cannot see it change', () => {
    renderWithProviders(<Portions />)

    expect(screen.getByText('1 concha')).toHaveAttribute('aria-live', 'polite')
  })
})
