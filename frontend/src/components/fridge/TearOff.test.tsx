import { act, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { TearOff } from './TearOff'

import { renderWithProviders } from '@/test/render'

const OPTIONS = [
  { value: 'corrida', label: 'corrida' },
  { value: 'musculacao', label: 'musculação' },
]

afterEach(() => {
  vi.useRealTimers()
})

describe('TearOff', () => {
  it('reports the strip only once it has been torn off', async () => {
    // A tirinha cai antes de o treino ser registrado, para a pessoa ver o gesto dela dar
    // certo. Quem chama recebe o valor no fim da animação, e não no clique.
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const onTear = vi.fn()
    const { user } = renderWithProviders(
      <TearOff title="Treinou hoje?" options={OPTIONS} onTear={onTear} />,
    )

    await user.click(screen.getByRole('button', { name: 'corrida' }))
    expect(onTear).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'corrida' })).toHaveClass('fr-rip')

    act(() => {
      vi.advanceTimersByTime(800)
    })
    expect(onTear).toHaveBeenCalledWith('corrida')
  })

  it('cannot be torn twice while the first strip is falling', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const onTear = vi.fn()
    const { user } = renderWithProviders(
      <TearOff title="Treinou hoje?" options={OPTIONS} onTear={onTear} />,
    )

    // A double tap on the same strip is the real risk: it stays clickable while it falls,
    // and a second report would log two workouts. The other strips are locked as well.
    await user.click(screen.getByRole('button', { name: 'corrida' }))
    await user.click(screen.getByRole('button', { name: 'corrida' }))
    expect(screen.getByRole('button', { name: 'musculação' })).toBeDisabled()
    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(onTear).toHaveBeenCalledOnce()
  })

  it('leaves the gap where the chosen strip was, and locks the rest', () => {
    renderWithProviders(
      <TearOff title="Treino feito!" options={OPTIONS} taken="corrida" onTear={vi.fn()} />,
    )

    expect(screen.queryByRole('button', { name: 'corrida' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'musculação' })).toBeDisabled()
  })
})
