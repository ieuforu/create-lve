import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/*', (route) => route.fulfill({ json: 'Ready' }))
  await page.goto('/contracts')
})

test('busy action keeps its name, focus and width and ignores repeat activation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const save = page.getByRole('button', { name: 'Save changes' })
  const width = (await save.boundingBox())?.width
  await save.press('Enter')
  await expect(save).toHaveAttribute('aria-busy', 'true')
  await expect(save).toBeFocused()
  await expect(save).toBeDisabled()
  await expect(save.locator('[data-slot="spinner"]')).toHaveCSS('animation-name', 'none')
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Attempts')).toHaveText('1')
  expect((await save.boundingBox())?.width).toBe(width)
  await expect(page.getByRole('button', { name: 'Unavailable' })).toHaveCSS('opacity', '0.45')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(
    colorScheme + ' controls align, preserve invalid color and wrap long labels',
    async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.setViewportSize({ width: 320, height: 760 })
      for (const [size, px] of [
        ['sm', 32],
        ['default', 36],
        ['lg', 40],
      ] as const) {
        const row = page.getByTestId(size)
        const icon = row.getByRole('button', { name: 'Add ' + size })
        await expect(icon).toHaveCSS('width', px + 'px')
        await expect(icon).toHaveCSS('height', px + 'px')
        await expect(icon.locator('svg')).toHaveCSS('width', '16px')
        for (const role of ['textbox', 'combobox'] as const) {
          await expect(row.getByRole(role)).toHaveCSS('min-height', px + 'px')
        }
      }
      const invalid = page.getByRole('textbox', { name: 'Name sm' })
      const border = await page.evaluate(
        'getComputedStyle(document.querySelector(\'[aria-invalid="true"]\')).borderColor',
      )
      await invalid.hover()
      await expect(invalid).toHaveCSS('border-color', String(border))
      const long = page.getByRole('button', { name: /VeryLong/ })
      expect((await long.boundingBox())?.height).toBeGreaterThan(36)
      expect(await page.evaluate('document.documentElement.scrollWidth')).toBeLessThanOrEqual(320)
    },
  )
}

test('keyboard toggles, radio navigation and selection work without pointer input', async ({
  page,
}) => {
  for (const role of ['checkbox', 'switch'] as const) {
    const control = page.getByRole(role)
    await control.press('Space')
    await expect(control).toBeChecked()
  }
  await page.getByRole('radio', { name: 'Red' }).press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Blue' })).toBeChecked()
  const select = page.getByRole('combobox', { name: 'Select default' })
  await select.press('Enter')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await expect(select).toHaveText('B')
  await expect(select).toBeFocused()
})

test('nested overlay closes before dialog and both return focus', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Open dialog' })
  await opener.click()
  const trigger = page.getByRole('button', { name: 'Nested details' })
  await trigger.click()
  await expect(page.getByText('Nested panel')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  const close = page.getByRole('button', { name: 'Close', exact: true })
  await expect(close).toHaveCSS('width', '36px')
  await close.click()
  await expect(opener).toBeFocused()
})

test('tooltip dismisses on Escape and notification can be dismissed explicitly', async ({
  page,
}) => {
  const help = page.getByRole('button', { name: 'Help', exact: true })
  await help.focus()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await expect(help).toHaveAccessibleDescription('Keyboard help')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toBeHidden()
  await page.getByRole('button', { name: 'Notify' }).click()
  await expect(page.getByText('Saved', { exact: true })).toBeVisible()
  await page.locator('[data-slot="toast"]').hover()
  await page.getByRole('button', { name: 'Dismiss notification' }).click()
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(0)
})

test('compact sizing is local, resets in a nested region and crosses a menu portal', async ({
  page,
}) => {
  for (const [size, px] of [
    ['sm', 28],
    ['default', 32],
    ['lg', 36],
  ] as const) {
    const button = page.getByRole('button', { name: 'Compact ' + size })
    await expect(button).toHaveCSS('height', px + 'px')
    await expect(button).toHaveCSS('padding-left', px - 20 + 'px')
  }
  await expect(page.getByRole('button', { name: 'Reset size' })).toHaveCSS('height', '36px')
  await expect(page.getByRole('button', { name: 'Save changes' })).toHaveCSS('height', '36px')
  await expect(page.getByLabel('Compact input')).toHaveCSS('min-height', '32px')
  const body = page.getByText('Compact region')
  await expect(body).toHaveCSS('font-size', '15px')
  await expect(body).toHaveClass(/text-muted-foreground/)
  await page.getByRole('button', { name: 'Compact menu' }).click()
  await expect(page.getByRole('menuitem', { name: 'Compact item' })).toHaveCSS('height', '32px')
})

test.describe('touch sizing', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } })
  test('compact regions keep normal sizing and touch-friendly menus', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Compact default' })).toHaveCSS('height', '36px')
    await expect(page.getByLabel('Compact input')).toHaveCSS('font-size', '16px')
    await page.getByRole('button', { name: 'Compact menu' }).tap()
    await expect(page.getByRole('menuitem', { name: 'Compact item' })).toHaveCSS('height', '44px')
  })
})
