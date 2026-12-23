import { expect, test, type Page } from '@playwright/test'

import { registerThroughTheUi } from './support/accounts'

/**
 * The first minutes of a new account, end to end (docs/design/screens/onboarding.md).
 *
 * One question per screen. Somebody alone answers them, sees the target the server computed,
 * gets the invite link and opens the app. The invited path, which opens on the pair and saves
 * the stake, is walked in entry.spec.ts, where the invite is made.
 */

const title = (page: Page, name: RegExp) => page.getByRole('heading', { level: 1, name })

/** Fails when the screen runs off the side on a phone. */
async function fitsTheWidth(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
}

async function answerEverything(page: Page) {
  await expect(title(page, /o que você quer agora/i)).toBeVisible()
  await fitsTheWidth(page)
  await page.getByRole('button', { name: /perder peso/i }).click()

  await expect(title(page, /quanto você pesa/i)).toBeVisible()
  await page.getByLabel('Peso').fill('78')
  await page.getByRole('button', { name: /^continuar$/i }).click()

  await expect(title(page, /quer chegar a quanto/i)).toBeVisible()
  await page.getByLabel('Alvo').fill('72')
  await page.getByRole('button', { name: /^continuar$/i }).click()

  await expect(title(page, /e a altura/i)).toBeVisible()
  await page.getByLabel('Altura').fill('179')
  await page.getByRole('button', { name: /^continuar$/i }).click()

  // The device's own date picker; typing the ISO value is what filling it amounts to.
  await expect(title(page, /quando você nasceu/i)).toBeVisible()
  await page.getByLabel('Nascimento').fill('1995-05-15')
  await page.getByRole('button', { name: /^continuar$/i }).click()

  await expect(title(page, /sexo/i)).toBeVisible()
  await page.getByRole('button', { name: /^masculino$/i }).click()

  // Choosing the routine is what saves the profile and asks the server for the target.
  await expect(title(page, /como é a sua semana/i)).toBeVisible()
  await fitsTheWidth(page)
  await page.getByRole('button', { name: /treino de verdade/i }).click()
}

test.describe('onboarding', () => {
  test('somebody alone answers, sees the target, gets the link and opens the app', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.setViewportSize({ width: 390, height: 844 })
    await registerThroughTheUi(page, 'Novato', { profile: 'empty' })
    await expect(page).toHaveURL(/\/onboarding/)
    // The name came with sign-up; nothing asks for it again.
    await expect(page.getByLabel(/nome/i)).toHaveCount(0)

    await answerEverything(page)

    await expect(title(page, /sua meta por dia.*\d kcal por dia/i)).toBeVisible({ timeout: 15000 })
    await fitsTheWidth(page)
    await page.getByRole('button', { name: /^continuar$/i }).click()

    await expect(title(page, /quem divide a porta/i)).toBeVisible()
    await expect(page.getByText(/\/invite\/[A-Z2-9]{8}$/)).toBeVisible()
    await fitsTheWidth(page)
    await page.getByRole('button', { name: /abrir minha porta/i }).click()

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 })
    // A target on the dashboard is the proof the profile was saved and computed from.
    await expect(page.getByText(/kcal/i).first()).toBeVisible()
  })

  test('refuses an impossible weight and says why, next to the field', async ({ page }) => {
    await registerThroughTheUi(page, 'Apressado', { profile: 'empty' })
    await expect(page).toHaveURL(/\/onboarding/)

    await page.getByRole('button', { name: /manter o peso/i }).click()
    await page.getByLabel('Peso').fill('999')
    await page.getByRole('button', { name: /^continuar$/i }).click()

    await expect(page.getByText('Peso entre 20 e 500 kg.')).toBeVisible()
    await expect(page.getByLabel('Peso')).toHaveAttribute('aria-invalid', 'true')
    await expect(title(page, /quanto você pesa/i)).toBeVisible()
  })
})
