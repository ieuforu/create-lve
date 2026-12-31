import { expect, test } from '@playwright/test'

test('an unknown route offers a way back home', async ({ page }) => {
  await page.goto('/does-not-exist')
  await expect(page.getByText('404', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Back home' }).click()
  await expect(page).toHaveURL(/\/$/)
})
