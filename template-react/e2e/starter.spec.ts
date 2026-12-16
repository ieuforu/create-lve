import { expect, test } from '@playwright/test'

test('the starter home page renders and triggers a toast', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start building.')

  await page.getByRole('button', { name: 'Show a toast' }).click()
  await expect(page.getByText('Everything is wired up.')).toBeVisible()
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
