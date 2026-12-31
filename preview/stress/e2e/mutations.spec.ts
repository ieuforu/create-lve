import { expect, test, type Page } from '@playwright/test'

async function openRoom(page: Page, plan: { delay: number; fail: boolean }[]) {
  await page.clock.install()
  await page.goto('/stress?room=a')
  await page.evaluate((steps) => {
    Object.assign(globalThis, { __starPlan: steps })
  }, plan)
  const star = page.getByTestId('star')
  await expect(star).toHaveAttribute('aria-pressed', 'false')
  return { star, pending: page.getByTestId('star-pending'), error: page.getByTestId('star-error') }
}

test('older successes and failures cannot overwrite the latest successful toggle', async ({
  page,
}) => {
  const { star, pending } = await openRoom(page, [
    { delay: 90_000, fail: true },
    { delay: 60_000, fail: false },
    { delay: 30_000, fail: false },
  ])
  for (const pressed of ['true', 'false', 'true']) {
    await star.click()
    await expect(star).toHaveAttribute('aria-pressed', pressed)
  }
  await expect(pending).toHaveAttribute('data-count', '3')
  for (const remaining of ['2', '1', '0']) {
    await page.clock.fastForward(30_000)
    await expect(pending).toHaveAttribute('data-count', remaining)
    await expect(star).toHaveAttribute('aria-pressed', 'true')
  }
  await expect(page.getByTestId('star-error')).toBeHidden()
})

test('failed toggles roll back in their own room even after navigation', async ({ page }) => {
  const { star, pending, error } = await openRoom(page, [
    { delay: 60_000, fail: true },
    { delay: 30_000, fail: true },
    { delay: 0, fail: false },
  ])
  await star.click()
  await star.click()
  await expect(pending).toHaveAttribute('data-count', '2')
  await expect(star).toHaveAttribute('aria-pressed', 'false')
  await page.clock.fastForward(30_000)
  await expect(pending).toHaveAttribute('data-count', '1')
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  await expect(error).toBeVisible()

  await page.getByTestId('room-b').click()
  await expect(star).toHaveAttribute('aria-pressed', 'false')
  await star.click()
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  await expect(pending).toHaveAttribute('data-count', '0')
  await page.clock.fastForward(30_000)
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  await expect(error).toBeHidden()

  await page.getByTestId('room-a').click()
  await expect(star).toHaveAttribute('aria-pressed', 'false')
  await expect(pending).toHaveAttribute('data-count', '0')
  await expect(error).toBeVisible()
})
