import { expect, test } from '@playwright/test'

test('the starter home page renders and triggers a toast', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start building.')

  const trigger = page.getByRole('button', { name: 'Show a toast' })
  await expect(trigger).toHaveCSS('min-height', '36px')
  await expect(trigger).toHaveCSS('padding-left', '16px')
  const pill = await page.evaluate(`(() => {
    const button = document.querySelector('[data-slot="card-frame-footer"] button')
    return parseFloat(getComputedStyle(button).borderTopLeftRadius) >= button.offsetHeight / 2
  })()`)
  expect(pill).toBe(true)
  const frame = page.locator('[data-slot="card-frame"]')
  await expect(frame).toHaveCSS('border-radius', '20px')
  await expect(frame).toHaveCSS('padding-left', '8px')
  await expect(frame.locator('[data-slot="card"]')).toHaveCSS('border-radius', '12px')
  await trigger.click()
  await expect(page.getByText('Everything is wired up.')).toBeVisible()
  const toast = page.locator('[data-slot="toast"]')
  await expect(toast).toHaveCSS('padding-top', '16px')
  await expect(toast).toHaveCSS('border-radius', '16px')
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

  await page.getByRole('link', { name: /Back home/ }).click()
  await expect(page).toHaveURL(/\/$/)
})
