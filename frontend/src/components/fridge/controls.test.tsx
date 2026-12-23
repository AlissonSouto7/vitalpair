import { act, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { HangTag } from './HangTag'
import { LabelField } from './LabelField'
import { PressButton } from './PressButton'
import { StepDots } from './StepDots'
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

  it('becomes a link when the action is opening another screen', () => {
    // "Criar conta" on the landing goes to the sign-up screen: a link, so it opens in a new
    // tab and is listed among the page's links, with the same pen-red press.
    renderWithProviders(<PressButton to="/register">Criar conta</PressButton>)

    const link = screen.getByRole('link', { name: 'Criar conta' })
    expect(link).toHaveAttribute('href', '/register')
    expect(link).toHaveClass('fr-press')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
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

describe('Sticker with a hint', () => {
  it('reads the hint as part of its name and still says whether it is chosen', () => {
    renderWithProviders(
      <Sticker pressed hint="Comer um pouco menos do que gasta">
        Perder peso
      </Sticker>,
    )

    const sticker = screen.getByRole('button', {
      name: 'Perder peso Comer um pouco menos do que gasta',
    })
    expect(sticker).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('StepDots', () => {
  it('says which step this is in words, not only in dots', () => {
    renderWithProviders(<StepDots step={3} total={9} />)

    const dots = screen.getByRole('img', { name: 'Passo 3 de 9' })
    expect(dots.querySelectorAll('i')).toHaveLength(9)
    expect(dots.querySelectorAll('i.fr-dot--done')).toHaveLength(2)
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

  it('reads its small line as part of its name', () => {
    // "Já tenho conta / entrar": the small line says what happens, and a screen reader has to
    // read both parts, or two buttons are left that only describe the person.
    renderWithProviders(<HangTag hint="entrar">Já tenho conta</HangTag>)

    expect(screen.getByRole('button', { name: 'Já tenho conta entrar' })).toBeInTheDocument()
  })

  it('becomes a link when it opens another screen', () => {
    // Opening another screen is navigation: a real link opens in a new tab with the middle
    // button and shows up in a screen reader's list of links.
    renderWithProviders(
      <HangTag to="/login" hint="entrar">
        Já tenho conta
      </HangTag>,
    )

    expect(screen.getByRole('link', { name: 'Já tenho conta entrar' })).toHaveAttribute(
      'href',
      '/login',
    )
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

  it('keeps what was typed as typed when asked to', () => {
    // E-mail and password must not show in capitals: people check what they typed by looking
    // at the field, and "VOCE@EMAIL.COM" hides a typo.
    renderWithProviders(<LabelField label="E-mail" keepCase onChange={() => undefined} />)

    expect(screen.getByRole('textbox', { name: 'E-mail' }).closest('.fr-field')).toHaveClass(
      'fr-field--as-typed',
    )
  })

  it('ties its error to the field, so it is read with it', () => {
    renderWithProviders(
      <LabelField label="E-mail" error="Falta o @ nesse e-mail." onChange={() => undefined} />,
    )

    const field = screen.getByRole('textbox', { name: 'E-mail' })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Falta o @ nesse e-mail.')
  })

  it('passes on a value the browser filled in without telling anyone', () => {
    // Chrome, filling from its suggestion list, writes the value without firing `input`. The
    // signal left is the :-webkit-autofill animation (vp-autofilled, in index.css).
    const onChange = vi.fn()
    renderWithProviders(<LabelField label="E-mail" onChange={onChange} />)
    const field = screen.getByRole('textbox', { name: 'E-mail' })

    // eslint-disable-next-line @typescript-eslint/unbound-method
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    act(() => {
      setter.call(field, 'voce@email.com')
      const autofilled = new Event('animationstart', { bubbles: true })
      Object.defineProperty(autofilled, 'animationName', { value: 'vp-autofilled' })
      field.dispatchEvent(autofilled)
    })

    expect(onChange).toHaveBeenLastCalledWith('voce@email.com')
  })
})

describe('LabelField with a unit', () => {
  it('reads the unit with the field, so a number is never read without its measure', () => {
    renderWithProviders(<LabelField label="Peso" unit="kg" value="68" onChange={() => {}} />)

    expect(screen.getByLabelText('Peso')).toHaveAccessibleDescription('kg')
  })

  it('reads the unit and the error together when both are there', () => {
    renderWithProviders(
      <LabelField
        label="Peso"
        unit="kg"
        error="Peso entre 20 e 500 kg."
        value=""
        onChange={() => {}}
      />,
    )

    expect(screen.getByLabelText('Peso')).toHaveAccessibleDescription('kg Peso entre 20 e 500 kg.')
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
