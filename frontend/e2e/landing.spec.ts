import { expect, test } from '@playwright/test'

/**
 * The public page, the only screen a stranger sees before deciding
 * (docs/design/screens/landing.md). The defects it can have are page defects: an anchor that
 * stops behind the sticky bar, a column that does not stack on a phone, a way in that leads
 * nowhere.
 */
test.describe('landing', () => {
  test.use({ locale: 'pt-BR' })

  test('tells the whole story, from the board to the questions', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Comida e treino')
    for (const name of ['Como funciona', /Os pontos/, /Quanto custa/, 'Dúvidas']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
    }
  })

  test('the example board scores the first meal once', async ({ page }) => {
    await page.goto('/')
    const board = page.getByRole('group', { name: 'Exemplo de placar' })

    await board.getByRole('button', { name: /Registrei uma refeição/ }).click()
    await expect(board.getByRole('img', { name: 'Você, 50 pontos' })).toBeVisible()

    await board.getByRole('button', { name: /Registrei uma refeição/ }).click()
    await expect(board.getByRole('img', { name: 'Você, 50 pontos' })).toBeVisible()
  })

  test('the top bar follows the page down and its links land below it', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Preço', exact: true }).click()

    const bar = page.locator('header').first()
    await expect(bar).toBeInViewport()
    const title = page.getByRole('heading', { level: 2, name: /Quanto custa/ })
    await expect(title).toBeInViewport()

    // Without the scroll margin the title stops under the bar; 40px of air tells the two apart.
    const barBox = (await bar.boundingBox())!
    const titleBox = (await title.boundingBox())!
    expect(titleBox.y - (barBox.y + barBox.height)).toBeGreaterThan(40)
  })

  test('on a phone it stacks, keeps the way in on top and runs off no side', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const bar = page.locator('header').first()
    await expect(bar.getByRole('link', { name: 'Entrar' })).toBeVisible()
    await expect(bar.getByRole('link', { name: 'Criar conta' })).toBeVisible()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('signing up from the top opens the sign-up form', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Criar conta grátis' }).click()

    await expect(page).toHaveURL(/\/register$/)
    await expect(page.getByRole('textbox', { name: /e-mail/i })).toBeVisible()
  })
})
