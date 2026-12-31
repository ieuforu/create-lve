import { expect, test, type Page } from '@playwright/test'

test('history and media above the viewport preserve the anchor', async ({ page }) => {
  await page.goto('/stress?room=a')
  const rows = page.getByTestId('feed').locator('article[data-mid]')
  await expect(rows).toHaveCount(1000)
  await page.evaluate(`document.querySelector('[data-mid="a-750"]').scrollIntoView()`)
  await expect(page.getByTestId('jump')).toBeVisible()
  await expect(page.locator('[data-mid="a-750"]')).toBeInViewport()

  // Wait for ResizeObserver corrections and three consecutive matching frames.
  const offset = () =>
    page.evaluate<number>(`(async () => {
      const row = document.querySelector('[data-mid="a-750"]')
      const feed = document.querySelector('[data-testid="feed"]')
      let previous, stable = 0
      while (stable < 2) {
        await new Promise(requestAnimationFrame)
        const top = row.getBoundingClientRect().top - feed.getBoundingClientRect().top
        stable = top === previous ? stable + 1 : 0
        previous = top
      }
      return previous
    })()`)
  const initial = await offset()
  await page.getByTestId('older').click()
  await expect(rows).toHaveCount(1050)
  await expect(rows.first()).toHaveAttribute('data-mid', 'a--50')
  expect(Math.abs((await offset()) - initial)).toBeLessThanOrEqual(1)

  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/diagram.svg', async (route) => {
    await gate
    await route.continue()
  })
  const media = page.locator('[data-mid="a-500"]').getByTestId('media')
  try {
    await page.getByTestId('expand').click()
    await expect(media).toHaveJSProperty('complete', false)
    expect(Math.abs((await offset()) - initial)).toBeLessThanOrEqual(1)
  } finally {
    release()
  }
  await page.waitForFunction(`(() => {
    const img = document.querySelector('[data-mid="a-500"] img[data-testid="media"]')
    return img?.complete && img.naturalWidth > 0
  })()`)
  expect(Math.abs((await offset()) - initial)).toBeLessThanOrEqual(1)
})

async function expectAtTop(page: Page) {
  const row = page.locator('[data-mid="a-750"]')
  await page.evaluate(
    'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))',
  )
  await expect(page.getByTestId('jump')).toBeVisible()
  await expect
    .poll(() =>
      row.evaluate((el) =>
        Math.abs(
          el.getBoundingClientRect().top -
            el.parentElement!.parentElement!.getBoundingClientRect().top,
        ),
      ),
    )
    .toBeLessThanOrEqual(1)
}

test('reflow from phone to desktop does not turn a reading position into follow mode', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 650 })
  await page.goto('/stress?room=a')
  const row = page.locator('[data-mid="a-750"]')
  await row.evaluate((el) => el.scrollIntoView())
  await expect(page.getByTestId('jump')).toBeVisible()
  await page.setViewportSize({ width: 1280, height: 800 })
  await expectAtTop(page)
})

test('browser back keeps the message anchor when another visit prepended history', async ({
  page,
}) => {
  await page.goto('/stress?room=a')
  const row = page.locator('[data-mid="a-750"]')
  const b = page.locator('[data-mid="b-999"]')
  await row.evaluate((el) => el.scrollIntoView())
  await expect(page.getByTestId('jump')).toBeVisible()
  await page.getByTestId('room-b').click()
  await expect(b).toBeAttached()
  await page.getByTestId('room-a').click()
  await expect(row).toBeInViewport()
  await page.getByTestId('older').click()
  await expect(page.locator('[data-mid="a--50"]')).toBeAttached()
  await expect(row).toBeInViewport()
  await page.goBack()
  await expect(b).toBeAttached()
  await page.goBack()
  await expect(page.locator('[data-mid="a--50"]')).toBeAttached()
  await expect(row).toBeInViewport()
  await expectAtTop(page)
})
