import { expect, test } from '@playwright/test'
import { responseGate } from './responseGate.ts'

test('late A leaves B visible and is cached for back navigation', async ({ page }) => {
  let requestsA = 0
  const { gate, release } = responseGate()
  await page.route('**/api/records/a', async (route) => {
    requestsA++
    await gate
    await route.fulfill({ json: 'Alpha' })
  })
  await page.route('**/api/records/b', (route) => route.fulfill({ json: 'Beta' }))

  const title = page.getByRole('heading')
  const pending = page.getByLabel('Pending records')
  try {
    await Promise.all([page.waitForRequest('**/api/records/a'), page.goto('/races?id=a')])
    await expect(page.getByText('Loading record')).toBeVisible()
    await page.getByRole('link', { name: 'Open B' }).click()
    await expect(title).toHaveText('Beta')
    await expect(pending).toHaveText('1')
  } finally {
    release()
  }
  // Wait for Query to process A, not just for the browser to receive the response.
  await expect(pending).toHaveText('0')
  await expect(title).toHaveText('Beta')
  await page.goBack()
  await expect(title).toHaveText('Alpha')
  await expect(pending).toHaveText('0')
  expect(requestsA).toBe(1)
})

test('a failed record does not block the next one and retries on return', async ({ page }) => {
  let requestsA = 0
  await page.route('**/api/records/a', (route) =>
    ++requestsA === 1 ? route.fulfill({ status: 404 }) : route.fulfill({ json: 'Alpha' }),
  )
  await page.route('**/api/records/b', (route) => route.fulfill({ json: 'Beta' }))

  await page.goto('/races?id=a')
  await expect(page.getByText('Failed', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Open B' }).click()
  await expect(page.getByRole('heading')).toHaveText('Beta')
  await page.goBack()
  await expect(page.getByRole('heading')).toHaveText('Alpha')
  expect(requestsA).toBe(2)
})
