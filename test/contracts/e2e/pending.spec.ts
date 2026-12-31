import { expect, test } from '@playwright/test'

import { responseGate } from './responseGate.ts'

test('the document shows a status until the entry script loads', async ({ page }) => {
  const { gate, release } = responseGate()
  await page.route('**/assets/*.js', async (route) => {
    await gate
    await route.continue()
  })

  const boot = page.locator('#boot-status')
  try {
    await Promise.all([
      page.waitForRequest('**/assets/*.js'),
      page.goto('/', { waitUntil: 'commit' }),
    ])
    await expect(boot).toHaveRole('status')
    await expect(boot).toHaveText('Loading…')
    await expect(boot).toBeVisible()
  } finally {
    release()
  }
  await expect(page.getByRole('heading', { name: 'React + Vite' })).toBeVisible()
  await expect(boot).toBeHidden()
})

test('a slow critical loader shows status while the panel starts in parallel', async ({ page }) => {
  const { gate, release } = responseGate()
  await page.route('**/api/title', async (route) => {
    await gate
    await route.fulfill({ json: 'Workspace' })
  })
  await page.route('**/api/panel', (route) => route.fulfill({ json: 'Panel data' }))

  const pending = page.locator('[data-slot="route-pending"]')
  const title = page.getByRole('heading', { name: 'Workspace' })
  try {
    await Promise.all([
      page.waitForRequest('**/api/title'),
      page.waitForRequest('**/api/panel', { timeout: 5000 }),
      page.goto('/contracts'),
    ])
    await expect(pending).toHaveRole('status')
    await expect(pending).toHaveText('Loading…')
    await expect(pending).toBeVisible()
    await expect(page.locator('#boot-status')).toBeHidden()
    await expect(title).toBeHidden()
  } finally {
    release()
  }
  await expect(title).toBeVisible()
  await expect(pending).toBeHidden()
})

test('a missing entry script offers a manual reload before React starts', async ({ page }) => {
  await page.route('**/assets/index-*.js', (route) => route.fulfill({ status: 404 }), { times: 1 })
  await page.goto('/?source=entry#latest')
  const boot = page.locator('#boot-status')
  await expect(boot).toContainText('Could not load')
  await boot.getByRole('button', { name: 'Reload page' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'React + Vite' })).toBeVisible()
  await expect(boot).toBeHidden()
  await expect(page).toHaveURL('/?source=entry#latest')
})
