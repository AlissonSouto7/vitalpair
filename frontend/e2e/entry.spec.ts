import { expect, test, type Page } from '@playwright/test'

import {
  activateThroughTheEmail,
  PASSWORD,
  registerThroughTheUi,
  uniqueEmail,
  withPortugueseUi,
} from './support/accounts'

/**
 * The entry door (docs/design/screens/auth.md), end to end.
 *
 * The invite path is the one that brings new people in, and every step of it used to lose
 * the invite somewhere: the code was kept in sessionStorage, which the activation link (opened
 * from a mail app, in a new tab) never sees, and a failed join was swallowed. This walks it the
 * way a person does, with the activation in a second tab.
 */

/** The access token of an account, for reading state the screens do not show. */
async function tokenFor(page: Page, email: string): Promise<string> {
  const response = await page.request.post('/api/v1/auth/login', {
    data: { email, password: PASSWORD },
  })
  expect(response.status(), await response.text()).toBe(200)
  return ((await response.json()) as { data: { accessToken: string } }).data.accessToken
}

async function pairOf(page: Page, email: string) {
  const response = await page.request.get('/api/v1/pair', {
    headers: { Authorization: `Bearer ${await tokenFor(page, email)}` },
  })
  expect(response.status(), await response.text()).toBe(200)
  return ((await response.json()) as { data: { status: string; inviteCode: string } }).data
}

test.describe('entering through the door', () => {
  test('an invite link leads through sign-up and activation into the pair', async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000)
    const inviter = await registerThroughTheUi(page, 'Convida')
    const { inviteCode } = await pairOf(page, inviter.email)

    // The invitee is somebody else on another browser: a context of their own.
    const context = await browser.newContext()
    const visitor = await context.newPage()
    await withPortugueseUi(visitor)
    await visitor.goto(`/invite/${inviteCode}`)

    // Who sent it comes first.
    await expect(visitor.getByRole('heading', { name: /te convidou/i })).toBeVisible()
    await visitor.getByRole('link', { name: /aceitar e criar conta/i }).click()

    const email = uniqueEmail('convidado')
    await visitor.locator('input[autocomplete="name"]').fill('Convidado')
    await visitor.locator('input[autocomplete="email"]').fill(email)
    await visitor.getByLabel('Senha', { exact: true }).fill(PASSWORD)
    await visitor.getByRole('button', { name: /criar conta/i }).click()
    await expect(visitor.getByRole('heading', { name: /olha o seu e-mail/i })).toBeVisible()

    // The activation link opens in a new tab, as it does from a mail app.
    const tab = await context.newPage()
    await withPortugueseUi(tab)
    await activateThroughTheEmail(tab, email)
    await tab.getByRole('button', { name: /^entrar$/i }).click()
    await expect(tab).toHaveURL(/\/login$/)
    await tab.locator('input[autocomplete="email"]').fill(email)
    await tab.getByLabel('Senha', { exact: true }).fill(PASSWORD)
    await tab.getByRole('button', { name: /^entrar$/i }).click()
    await expect(tab).toHaveURL(/\/onboarding/)

    expect((await pairOf(tab, email)).status).toBe('ACTIVE')

    // Already in the pair, so the onboarding opens on it instead of asking who they play with,
    // and the stake chosen there is saved to the season (the old flow threw it away).
    await expect(tab.getByRole('heading', { level: 1, name: /você e suite/i })).toBeVisible()
    await tab.getByRole('button', { name: /escolhe o filme do mês/i }).click()
    await tab.getByRole('button', { name: /combinado/i }).click()
    await expect(
      tab.getByRole('heading', { level: 1, name: /o que você quer agora/i }),
    ).toBeVisible()
    const season = await tab.request.get('/api/v1/season', {
      headers: { Authorization: `Bearer ${await tokenFor(tab, email)}` },
    })
    expect(((await season.json()) as { data: { stake: string } }).data.stake).toBe(
      'Quem perder escolhe o filme do mês',
    )
    await context.close()
  })

  test('fits a phone without running off the side', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await withPortugueseUi(page)
    for (const route of ['/start', '/register', '/login', '/forgot-password']) {
      await page.goto(route)
      await expect(page.getByRole('heading').first()).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${route} scrolls sideways`).toBeLessThanOrEqual(0)
    }
  })
})
