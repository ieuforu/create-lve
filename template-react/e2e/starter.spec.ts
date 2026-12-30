import { expect, test } from '@playwright/test'

test('the landing page shows the starter without a call to action', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('React + Vite')
  await expect(page.locator('main a, main button')).toHaveCount(0)
})

test('the theme toggle works with the keyboard and survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Toggle color scheme' })
  const other = await page.context().newPage()
  await other.emulateMedia({ colorScheme: 'light' })
  await other.goto('/')
  await other.getByRole('button', { name: 'Toggle color scheme' }).waitFor()
  await toggle.press('Enter')
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'dark')
  await other.route('**/*.js', (route) => route.abort())
  await other.reload()
  await expect(other.locator('html')).toHaveCSS('color-scheme', 'dark')
  await other.close()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await toggle.click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light dark')
})

test('the home page stays inside a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const width = await page.evaluate('document.documentElement.scrollWidth')
  expect(width).toBeLessThanOrEqual(390)
})

test('an unknown route renders the feature-owned not-found page', async ({ page }) => {
  await page.goto('/does-not-exist')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This route ends here.')
  await expect(page.getByText('404', { exact: true })).toBeVisible()

  const frame = page.locator('[data-slot="card-frame"]')
  await expect(frame).toHaveCSS('border-radius', '20px')
  await expect(frame).toHaveCSS('padding-left', '8px')
  await expect(frame.locator('[data-slot="card"]')).toHaveCSS('border-radius', '12px')

  const backHome = page.getByRole('link', { name: /Back home/ })
  await expect(backHome).toHaveCSS('min-height', '36px')
  await expect(backHome).toHaveCSS('padding-left', '16px')
  const pill = await page.evaluate(`(() => {
    const link = document.querySelector('main a')
    return parseFloat(getComputedStyle(link).borderTopLeftRadius) >= link.offsetHeight / 2
  })()`)
  expect(pill).toBe(true)
  await backHome.click()
  await expect(page).toHaveURL(/\/$/)
})
