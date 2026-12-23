import { act, screen, waitFor } from '@testing-library/react'
import { http } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'

import { OnboardingPage } from './OnboardingPage'

import { SERVER_DEFAULT_STAKE } from '@/features/season/stake'
import { useAuthStore } from '@/store/authStore'
import {
  pairActiveFixture,
  pairPendingFixture,
  profileFixture,
  seasonFixture,
  tdeeFixture,
} from '@/test/fixtures'
import { fail, ok, path, recording } from '@/test/msw/api'
import { server } from '@/test/msw/server'
import { i18n, renderWithProviders } from '@/test/render'
import type { Pair } from '@/types/pair'
import type { UpdateProfilePayload } from '@/types/profile'

type User = ReturnType<typeof renderWithProviders>['user']

const t = (key: string, options?: Record<string, unknown>) => i18n.t(key as never, options)

/** A fresh account: the name from sign-up and nothing else. */
const freshProfile = {
  ...profileFixture,
  goal: null,
  activityLevel: null,
  weightKg: null,
  heightCm: null,
  birthDate: null,
  sex: null,
}

function mount({ pair = pairPendingFixture }: { pair?: Pair } = {}) {
  useAuthStore.setState({ userId: 'u1' })
  const profile = recording<UpdateProfilePayload>('put', '/users/me', () => ok(profileFixture))
  const stake = recording<{ stake: string }>('put', '/season/stake', () => ok(seasonFixture))
  server.use(
    profile.handler,
    stake.handler,
    http.get(path('/users/me'), () => ok(freshProfile)),
    http.get(path('/users/me/tdee'), () => ok(tdeeFixture)),
    http.get(path('/pair'), () => ok(pair)),
    http.get(path('/season'), () =>
      ok({ ...seasonFixture, stake: SERVER_DEFAULT_STAKE, day: 3, total: 30, daysLeft: 27 }),
    ),
  )
  const view = renderWithProviders(
    <Routes>
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/dashboard" element={<p>painel</p>} />
      <Route path="/login" element={<p>login</p>} />
    </Routes>,
    { route: '/onboarding' },
  )
  return { profileCalls: profile.calls, stakeCalls: stake.calls, ...view }
}

const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const press = (user: User, name: string) => user.click(screen.getByRole('button', { name }))
const tap = (user: User, name: string | RegExp) =>
  user.click(
    screen.getByRole('button', { name: typeof name === 'string' ? new RegExp(name) : name }),
  )

async function typeInto(user: User, label: string, value: string) {
  const field = screen.getByLabelText(label)
  await user.clear(field)
  await user.type(field, value)
}

/** Answers every question with ordinary values, up to the routine. */
async function answerAll(user: User, goal = t('onboarding.goalLoseLabel')) {
  await heading(t('onboarding.goalTitle'))
  await tap(user, goal)
  await heading(t('onboarding.weightTitle'))
  await typeInto(user, t('onboarding.weightLabel'), '78')
  await press(user, t('onboarding.continue'))
  if (goal === t('onboarding.goalLoseLabel')) {
    await heading(new RegExp(t('onboarding.targetTitle')))
    await typeInto(user, t('onboarding.targetLabel'), '70')
    await press(user, t('onboarding.continue'))
  }
  await heading(t('onboarding.heightTitle'))
  await typeInto(user, t('onboarding.heightLabel'), '179')
  await press(user, t('onboarding.continue'))
  await heading(t('onboarding.birthTitle'))
  await user.type(screen.getByLabelText(t('onboarding.birthLabel')), '1995-05-15')
  await press(user, t('onboarding.continue'))
  await heading(new RegExp(t('onboarding.sexTitle')))
  await press(user, t('onboarding.sexMale'))
  await heading(new RegExp(t('onboarding.routineTitle')))
}

afterEach(() => {
  useAuthStore.setState({ userId: null })
})

describe('OnboardingPage, somebody alone', () => {
  it('never asks for the name again, and sends it from sign-up with the numbers as numbers', async () => {
    const { user, profileCalls } = mount()

    await answerAll(user)
    expect(screen.queryByLabelText(/nome/i)).not.toBeInTheDocument()
    await tap(user, t('onboarding.actModerateLabel'))

    await heading(new RegExp(t('onboarding.resultTitle')))
    expect(profileCalls).toEqual([
      {
        name: 'Ana Souza',
        goal: 'LOSE_WEIGHT',
        weightKg: 78,
        targetWeightKg: 70,
        heightCm: 179,
        birthDate: '1995-05-15',
        sex: 'MALE',
        activityLevel: 'MODERATE',
      },
    ])
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      t('onboarding.kcalPerDay', { kcal: '2.100' }),
    )
  })

  it('ends on the invite link, and opening the app needs no pair', async () => {
    const { user } = mount()
    await answerAll(user, t('onboarding.goalMaintainLabel'))
    await tap(user, t('onboarding.actLightLabel'))
    await heading(new RegExp(t('onboarding.resultTitle')))
    await press(user, t('onboarding.continue'))

    await heading(new RegExp(t('onboarding.inviteTitle')))
    expect(screen.getByText(/\/invite\/ABCD2345$/)).toBeInTheDocument()
    await press(user, t('onboarding.finishSolo'))
    expect(await screen.findByText('painel')).toBeInTheDocument()
  })

  it('skips the target weight for somebody keeping their weight', async () => {
    const { user } = mount()
    await heading(t('onboarding.goalTitle'))
    await tap(user, t('onboarding.goalMaintainLabel'))
    await heading(t('onboarding.weightTitle'))
    await typeInto(user, t('onboarding.weightLabel'), '78')
    await press(user, t('onboarding.continue'))

    expect(await heading(t('onboarding.heightTitle'))).toBeInTheDocument()
  })

  it('refuses an impossible weight next to the field, and stays', async () => {
    const { user } = mount()
    await heading(t('onboarding.goalTitle'))
    await tap(user, t('onboarding.goalMaintainLabel'))
    await heading(t('onboarding.weightTitle'))
    await typeInto(user, t('onboarding.weightLabel'), '999')
    await press(user, t('onboarding.continue'))

    expect(await screen.findByRole('alert')).toHaveTextContent(t('onboarding.weightInvalid'))
    expect(screen.getByLabelText(t('onboarding.weightLabel'))).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(t('onboarding.weightTitle'))
  })

  it('refuses a target that contradicts the goal, saying the weight it has to beat', async () => {
    const { user } = mount()
    await heading(t('onboarding.goalTitle'))
    await tap(user, t('onboarding.goalLoseLabel'))
    await heading(t('onboarding.weightTitle'))
    await typeInto(user, t('onboarding.weightLabel'), '78')
    await press(user, t('onboarding.continue'))
    await heading(new RegExp(t('onboarding.targetTitle')))
    await typeInto(user, t('onboarding.targetLabel'), '90')
    await press(user, t('onboarding.continue'))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      t('onboarding.targetAboveCurrent', { kg: 78 }),
    )
  })

  it('lets the target be skipped, and sends no target', async () => {
    const { user, profileCalls } = mount()
    await heading(t('onboarding.goalTitle'))
    await tap(user, t('onboarding.goalLoseLabel'))
    await heading(t('onboarding.weightTitle'))
    await typeInto(user, t('onboarding.weightLabel'), '78')
    await press(user, t('onboarding.continue'))
    await heading(new RegExp(t('onboarding.targetTitle')))
    await press(user, t('onboarding.skip'))
    await heading(t('onboarding.heightTitle'))
    await typeInto(user, t('onboarding.heightLabel'), '179')
    await press(user, t('onboarding.continue'))
    await user.type(await screen.findByLabelText(t('onboarding.birthLabel')), '1995-05-15')
    await press(user, t('onboarding.continue'))
    await heading(new RegExp(t('onboarding.sexTitle')))
    await press(user, t('onboarding.sexOther'))
    await heading(new RegExp(t('onboarding.routineTitle')))
    await tap(user, t('onboarding.actLightLabel'))

    await heading(new RegExp(t('onboarding.resultTitle')))
    expect(profileCalls[0].targetWeightKg).toBeNull()
  })

  it('keeps what was typed when the person goes back', async () => {
    const { user } = mount()
    await heading(t('onboarding.goalTitle'))
    await tap(user, t('onboarding.goalMaintainLabel'))
    await heading(t('onboarding.weightTitle'))
    await typeInto(user, t('onboarding.weightLabel'), '78')
    await press(user, t('onboarding.continue'))
    await heading(t('onboarding.heightTitle'))
    await press(user, t('onboarding.back'))

    await heading(t('onboarding.weightTitle'))
    expect(screen.getByLabelText(t('onboarding.weightLabel'))).toHaveValue('78')
  })

  it('keeps the answers and offers to try again when the target cannot be computed', async () => {
    const { user } = mount()
    server.use(http.get(path('/users/me/tdee'), () => fail(500, 'boom')))
    await answerAll(user, t('onboarding.goalMaintainLabel'))
    await tap(user, t('onboarding.actLightLabel'))

    expect(await screen.findByRole('alert')).toHaveTextContent(t('onboarding.calcFailed'))
    server.use(http.get(path('/users/me/tdee'), () => ok(tdeeFixture)))
    await press(user, t('onboarding.retry'))
    expect(await heading(new RegExp(t('onboarding.resultTitle')))).toBeInTheDocument()
  })

  it('checks the shape of a typed code before asking the server', async () => {
    const { user } = mount()
    const join = recording('post', '/pair/join/:code', () => ok(pairActiveFixture))
    server.use(join.handler)
    await answerAll(user, t('onboarding.goalMaintainLabel'))
    await tap(user, t('onboarding.actLightLabel'))
    await heading(new RegExp(t('onboarding.resultTitle')))
    await press(user, t('onboarding.continue'))
    await heading(new RegExp(t('onboarding.inviteTitle')))

    await user.type(screen.getByLabelText(t('onboarding.codeLabel')), 'abc')
    await press(user, t('onboarding.join'))

    expect(await screen.findByRole('alert')).toHaveTextContent(t('onboarding.codeInvalid'))
    expect(join.calls).toHaveLength(0)
  })

  it('says so when a code does not exist', async () => {
    const { user } = mount()
    server.use(http.post(path('/pair/join/:code'), () => fail(404, 'Convite inválido')))
    await answerAll(user, t('onboarding.goalMaintainLabel'))
    await tap(user, t('onboarding.actLightLabel'))
    await heading(new RegExp(t('onboarding.resultTitle')))
    await press(user, t('onboarding.continue'))
    await heading(new RegExp(t('onboarding.inviteTitle')))

    await user.type(screen.getByLabelText(t('onboarding.codeLabel')), 'K7Q29FMZ')
    await press(user, t('onboarding.join'))

    expect(await screen.findByRole('alert')).toHaveTextContent(t('onboarding.joinFailed'))
  })

  it('joins with a code and ends on the stake, with the session renewed', async () => {
    const { user } = mount()
    const join = recording('post', '/pair/join/:code', () => ok(pairActiveFixture))
    const refresh = recording('post', '/auth/refresh', () =>
      ok({ accessToken: 'new', userId: 'u1' }),
    )
    server.use(join.handler, refresh.handler)
    await answerAll(user, t('onboarding.goalMaintainLabel'))
    await tap(user, t('onboarding.actLightLabel'))
    await heading(new RegExp(t('onboarding.resultTitle')))
    await press(user, t('onboarding.continue'))
    await heading(new RegExp(t('onboarding.inviteTitle')))

    // The pair answers as formed from here on, as the server would after the join.
    server.use(http.get(path('/pair'), () => ok(pairActiveFixture)))
    await user.type(screen.getByLabelText(t('onboarding.codeLabel')), 'k7q29fmx')
    await press(user, t('onboarding.join'))

    expect(await heading(/Você e Bruno/)).toBeInTheDocument()
    expect(join.calls).toHaveLength(1)
    expect(refresh.calls).toHaveLength(1)
    expect(screen.getByRole('button', { name: t('onboarding.finishPair') })).toBeInTheDocument()
  })

  it('signs out from any screen', async () => {
    const { user } = mount()
    const logout = recording('post', '/auth/logout', () => ok(null))
    server.use(logout.handler)
    await heading(t('onboarding.goalTitle'))

    await press(user, t('onboarding.exit'))

    expect(await screen.findByText('login')).toBeInTheDocument()
    expect(logout.calls).toHaveLength(1)
  })
})

describe('OnboardingPage, somebody who arrived through an invite', () => {
  it('opens on the pair and never asks who they play with', async () => {
    const { user } = mount({ pair: pairActiveFixture })

    expect(await heading(/Você e Bruno/)).toBeInTheDocument()
    expect(
      await screen.findByText(t('onboarding.pairDay', { day: 3, total: 30 })),
    ).toBeInTheDocument()

    await press(user, t('onboarding.stakeSave'))
    await heading(t('onboarding.goalTitle'))
    expect(screen.queryByText(t('onboarding.inviteTitle'))).not.toBeInTheDocument()
  })

  it('saves the stake to the season, which the old flow threw away', async () => {
    const { user, stakeCalls } = mount({ pair: pairActiveFixture })
    await heading(/Você e Bruno/)

    await press(user, t('onboarding.stakeMovieShort'))
    await press(user, t('onboarding.stakeSave'))

    await heading(t('onboarding.goalTitle'))
    expect(stakeCalls).toEqual([{ stake: t('onboarding.stakeMovie') }])
  })

  it('saves a stake the person wrote', async () => {
    const { user, stakeCalls } = mount({ pair: pairActiveFixture })
    await heading(/Você e Bruno/)

    await press(user, t('onboarding.stakeOwn'))
    await user.type(screen.getByLabelText(t('onboarding.stakeLabel')), 'Quem perder faz o café')
    await press(user, t('onboarding.stakeSave'))

    await heading(t('onboarding.goalTitle'))
    expect(stakeCalls).toEqual([{ stake: 'Quem perder faz o café' }])
  })

  it('sends nothing when the stake already in the season is kept', async () => {
    const { user, stakeCalls } = mount({ pair: pairActiveFixture })
    await heading(/Você e Bruno/)
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: t('onboarding.stakeDinnerShort') }),
      ).toHaveAttribute('aria-pressed', 'true'),
    )

    await press(user, t('onboarding.stakeSave'))

    await heading(t('onboarding.goalTitle'))
    expect(stakeCalls).toHaveLength(0)
  })

  it('does not write the default stake in another language when it is only confirmed', async () => {
    const { user, stakeCalls } = mount({ pair: pairActiveFixture })
    await act(() => i18n.changeLanguage('en'))
    await heading(/You and Bruno/)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'pays for dinner' })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    )

    await press(user, 'Deal, now it is your turn')

    await heading('What do you want right now?')
    expect(stakeCalls).toHaveLength(0)
    await act(() => i18n.changeLanguage('pt'))
  })

  it('stays on the pair and says so when the stake cannot be saved', async () => {
    const { user } = mount({ pair: pairActiveFixture })
    server.use(http.put(path('/season/stake'), () => fail(500, 'boom')))
    await heading(/Você e Bruno/)

    await press(user, t('onboarding.stakeMovieShort'))
    await press(user, t('onboarding.stakeSave'))

    expect(await screen.findByRole('alert')).toHaveTextContent(t('onboarding.stakeFailed'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Você e Bruno/)
  })

  it('ends on the target, which starts the scoreboard', async () => {
    const { user } = mount({ pair: pairActiveFixture })
    await heading(/Você e Bruno/)
    await press(user, t('onboarding.stakeSave'))
    await answerAll(user, t('onboarding.goalMaintainLabel'))
    await tap(user, t('onboarding.actLightLabel'))
    await heading(new RegExp(t('onboarding.resultTitle')))

    await press(user, t('onboarding.finishPair'))
    expect(await screen.findByText('painel')).toBeInTheDocument()
  })
})
