import { expect, test } from '@playwright/test'
import { responseGate } from './responseGate.ts'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/title', (route) => route.fulfill({ json: 'Workspace' }))
  await page.route('**/api/panel', (route) => route.fulfill({ json: 'Panel data' }))
})

test('the not-found action navigates through the router without a reload', async ({ page }) => {
  await page.goto('/missing-page')
  const home = page.getByRole('link', { name: 'Back home' })
  await expect(home).toHaveAttribute('href', '/')
  await page.locator('html').evaluate((el) => el.setAttribute('data-route-test', 'ready'))
  await home.press('Enter')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('html')).toHaveAttribute('data-route-test', 'ready')
})

test('a slow panel never blocks the title and retries independently', async ({ page }) => {
  let titles = 0,
    panels = 0
  const { gate, release } = responseGate()
  await page.route('**/api/title', (route) => {
    titles++
    return route.fallback()
  })
  await page.route('**/api/panel', async (route) => {
    if (++panels > 1) return route.fallback()
    await gate
    await route.fulfill({ status: 404 })
  })
  try {
    await page.goto('/contracts')
    await expect(page.getByRole('heading', { name: 'Workspace' })).toBeVisible()
    await expect(page.getByText('Loading', { exact: true })).toBeVisible()
  } finally {
    release()
  }
  await page.getByRole('button', { name: 'Retry panel' }).click()
  await expect(page.getByText('Panel data')).toBeVisible()
  expect(titles).toBe(1)
  expect(panels).toBe(2)
})

test('dialog restores focus, disabled menu actions stay inert and popover fits a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/contracts')
  const dialog = page.getByRole('button', { name: 'Open dialog' })
  await dialog.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeFocused()
  await page.getByRole('button', { name: 'Actions' }).press('ArrowDown')
  await expect(page.getByRole('menuitem', { name: 'First' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  const disabled = page.getByRole('menuitem', { name: 'Disabled' })
  await expect(page.getByRole('menuitem', { name: 'Last' })).toBeFocused()
  await expect(disabled).toBeDisabled()
  await disabled.press('Enter')
  await expect(page.getByRole('menu')).toBeVisible()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('menuitem', { name: 'First' })).toBeFocused()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Details' }).click()
  const popup = page.locator('.contract-positioner [data-slot="popover-content"]')
  await expect(popup).toBeVisible()
  await expect
    .poll(async () => {
      const rect = await popup.boundingBox()
      return rect && rect.x >= 11 && rect.x + rect.width <= 309
    })
    .toBe(true)
})

for (const orientation of ['horizontal', 'vertical']) {
  test(orientation + ' tabs track keyboard selection in both variants', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
    await page.goto('/contracts')
    const vertical = orientation === 'vertical'
    for (const variant of ['segmented', 'underline']) {
      const list = page.getByRole('tablist', { name: orientation + ' ' + variant })
      await list.getByRole('tab', { name: 'Alpha' }).press(vertical ? 'ArrowDown' : 'ArrowRight')
      await expect(list.getByRole('tab', { name: 'Beta' })).toBeFocused()
      await page.keyboard.press('Enter')
      const selected = list.getByRole('tab', { name: 'Beta', selected: true })
      await expect(selected).toBeFocused()
      const indicator = list.locator('[data-slot="tabs-indicator"]')
      await expect
        .poll(async () => {
          const a = await selected.boundingBox()
          const b = await indicator.boundingBox()
          if (!a || !b) return false
          const start = vertical ? 'y' : 'x'
          const size = vertical ? 'height' : 'width'
          return Math.abs(a[start] - b[start]) < 1.1 && Math.abs(a[size] - b[size]) < 1.1
        })
        .toBe(true)
    }
  })
}

test('a failed critical loader recovers in place without reloading the document', async ({
  page,
}) => {
  let documents = 0
  page.on('request', (request) => {
    if (request.resourceType() === 'document') documents++
  })
  let attempts = 0
  await page.route('**/api/title', (route) =>
    ++attempts === 1 ? route.fulfill({ status: 404 }) : route.fallback(),
  )
  await page.goto('/contracts')
  const retry = page.getByRole('button', { name: 'Try again' })
  await expect(retry).toBeVisible()
  await retry.click()
  await expect(page.getByRole('heading', { name: 'Workspace' })).toBeVisible()
  expect(documents).toBe(1)
  expect(attempts).toBe(2)
})

test('viewport behavior matches CSS and a narrow toolbar keeps focus when it wraps', async ({
  page,
}) => {
  await page.goto('/contracts')
  const toolbar = page.getByRole('toolbar', { name: 'Arrange' })
  const first = toolbar.getByRole('button', { name: 'Align left' })
  for (const width of [575, 576, 320]) {
    await page.setViewportSize({ width, height: 740 })
    await expect(page.getByLabel('Wide phone')).toHaveText(width >= 576 ? 'wide' : 'base')
    await expect(page.getByText('Wide layout')).toBeVisible({ visible: width >= 576 })
    await expect(first).toHaveCSS('padding-inline-start', width < 384 ? '12px' : '16px')
  }
  await first.press('ArrowRight')
  await expect(toolbar.getByRole('button', { name: 'Center' })).toBeFocused()
  await page.evaluate('document.querySelector("[role=toolbar]").style.width = "160px"')
  await page.keyboard.press('ArrowRight')
  const last = toolbar.getByRole('button', { name: 'Distribute' })
  await expect(last).toBeFocused()
  expect((await last.boundingBox())!.y).toBeGreaterThan((await first.boundingBox())!.y)
})

test('RTL tabs move left to the next item and align the indicator', async ({ page }) => {
  await page.goto('/contracts')
  const list = page.getByRole('tablist', { name: 'RTL' })
  await list.getByRole('tab', { name: 'Start' }).press('ArrowLeft')
  const next = list.getByRole('tab', { name: 'Next' })
  await expect(next).toBeFocused()
  await next.press('Enter')
  await expect(next).toHaveAttribute('aria-selected', 'true')
  const indicator = list.locator('[data-slot="tabs-indicator"]')
  await expect
    .poll(async () => {
      const a = await next.boundingBox()
      const b = await indicator.boundingBox()
      return a && b && Math.abs(a.x - b.x) < 1.1
    })
    .toBe(true)
})
