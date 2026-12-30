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
          const field = row.getByRole(role)
          if (role === 'textbox') {
            await expect(field).toHaveCSS('border-radius', size === 'lg' ? '12px' : '8px')
            const inset = { sm: 10, default: 12, lg: 16 }[size]
            await expect(field).toHaveCSS('padding-inline-start', inset - 1 + 'px')
          } else {
            const radius = await page.evaluate(
              `parseFloat(getComputedStyle(document.querySelector('[data-testid="${size}"] [role="combobox"]')).borderTopLeftRadius)`,
            )
            expect(radius).toBeGreaterThanOrEqual(px / 2)
            const inset = { sm: 12, default: 16, lg: 20 }[size]
            await expect(field).toHaveCSS('padding-inline-start', inset - 1 + 'px')
          }
          const transparent = 'rgba(0, 0, 0, 0)'
          if (size === 'lg')
            await expect(row.getByRole(role)).not.toHaveCSS('background-color', transparent)
          else await expect(row.getByRole(role)).toHaveCSS('background-color', transparent)
        }
      }
      const invalid = page.getByRole('textbox', { name: 'Name sm' })
      const border = await page.evaluate(
        'getComputedStyle(document.querySelector(\'[aria-invalid="true"]\')).borderColor',
      )
      await invalid.hover()
      await expect(invalid).toHaveCSS('border-color', String(border))
      await invalid.click()
      await expect(invalid).toHaveCSS('border-color', String(border))
      const long = page.getByRole('button', { name: /VeryLong/ })
      expect((await long.boundingBox())?.height).toBeGreaterThan(36)
      expect(await page.evaluate('document.documentElement.scrollWidth')).toBeLessThanOrEqual(320)
    },
  )
}

test('segmented tracks align with buttons and follow keyboard selection', async ({ page }) => {
  for (const [name, height] of [
    ['Period', 36],
    ['Small period', 32],
    ['Compact period', 32],
  ] as const) {
    const track = page.getByRole('tablist', { name, exact: true })
    await expect(track).toHaveCSS('height', height + 'px')
    await track.getByRole('tab', { name: 'Day' }).press('ArrowRight')
    await expect(track.getByRole('tab', { name: 'Week' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(track.getByRole('tab', { selected: true })).toHaveText('Week')
    await expect(track.locator('[data-slot="tabs-indicator"]')).toHaveCSS(
      'height',
      height - 4 + 'px',
    )
  }
})

test('select keeps its position, aligns labels and distinguishes pointer and Tab', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const select = page.getByRole('combobox', { name: 'Select default' })
  const before = await select.boundingBox()
  await select.click()
  const menu = page.getByRole('listbox')
  await expect(menu).toBeVisible()
  expect(await select.boundingBox()).toEqual(before)
  const options = menu.getByRole('option')
  const first = menu.getByText('A', { exact: true })
  const last = menu.getByText('B', { exact: true })
  expect((await first.boundingBox())?.x).toEqual((await last.boundingBox())?.x)
  await options.last().click()
  await expect(select).toHaveText('B')
  await expect(select).toHaveCSS('outline-style', 'none')
  expect(await select.boundingBox()).toEqual(before)
  await page.getByRole('textbox', { name: 'Name default' }).click()
  await page.keyboard.press('Tab')
  await expect(select).toBeFocused()
  await expect(select).toHaveCSS('outline-style', 'solid')
  await expect(select).toHaveCSS('outline-width', '2px')
})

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

test('segmented tabs yield space before scrolling and retain keyboard access', async ({ page }) => {
  const tabs = page.getByRole('tablist', { name: 'Workspace sections' })
  const panel = page.getByTestId('narrow-panel')
  await expect(panel).toHaveCSS('width', '240px')
  const overflow = () =>
    page.evaluate(`(() => {
    const list = document.querySelector('[data-testid="narrow-panel"] [role="tablist"]')
    return list.scrollWidth - list.clientWidth
  })()`)
  expect(await overflow()).toBe(0)
  expect(
    await page.evaluate(
      `[...document.querySelectorAll('[data-testid="narrow-panel"] [data-slot^="card"]')].every(el => el.scrollWidth <= el.clientWidth)`,
    ),
  ).toBe(true)
  await page.evaluate(
    `document.querySelector('[data-testid="narrow-panel"]').style.width = '160px'`,
  )
  expect(await overflow()).toBeGreaterThan(0)
  await tabs.getByRole('tab', { name: 'Settings' }).press('End')
  await page.keyboard.press('Enter')
  const active = tabs.getByRole('tab', { name: 'Activity', selected: true })
  await expect(active).toBeFocused()
  await expect(active).toBeInViewport({ ratio: 0.98 })
})

test.describe('touch sizing', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } })
  test('short viewports keep the dialog footer reachable and touch targets large', async ({
    page,
  }) => {
    const tabs = page.getByRole('tablist', { name: 'Workspace sections' })
    await expect(tabs.getByRole('tab', { name: 'Settings' })).toHaveCSS('height', '44px')
    await page.setViewportSize({ width: 320, height: 320 })
    const opener = page.getByRole('button', { name: 'Inspect' })
    await opener.tap()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('button', { name: 'Close' })).toHaveCSS('width', '44px')
    await expect(dialog.locator('[data-slot="dialog-header"]')).toHaveCSS(
      'padding-inline-start',
      '16px',
    )
    expect(
      await page.evaluate(`(() => {
      const el = document.querySelector('[data-slot="dialog-content"]')
      return el.scrollHeight > el.clientHeight && el.scrollWidth <= el.clientWidth
    })()`),
    ).toBe(true)
    await dialog.getByRole('button', { name: 'Done' }).tap()
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })
  test('compact regions keep normal sizing and touch-friendly menus', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Compact default' })).toHaveCSS('height', '36px')
    await expect(page.getByLabel('Compact input')).toHaveCSS('font-size', '16px')
    await page.getByRole('button', { name: 'Compact menu' }).tap()
    await expect(page.getByRole('menuitem', { name: 'Compact item' })).toHaveCSS('height', '44px')
  })
})

test('only the button surface responds to pressure and icons align with labels', async ({
  page,
}) => {
  const add = page.getByRole('button', { name: 'Add 2 files' })
  const icon = add.locator('svg')
  await expect(icon).toHaveCSS('width', '18px')
  await expect(icon).toHaveCSS('margin-inline-start', '-1px')
  await expect(icon).toHaveCSS('margin-inline-end', '0px')
  const surface = () =>
    page.evaluate(
      `getComputedStyle(document.querySelector('[data-testid="add-files"]'), '::before').transform`,
    )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await add.hover()
  const before = await icon.boundingBox()
  await page.mouse.down()
  await expect.poll(surface).toMatch(/^matrix\(0\.97,/)
  expect(await icon.boundingBox()).toEqual(before)
  await expect(add).toHaveCSS('transform', 'none')
  await page.mouse.up()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.down()
  await expect.poll(surface).toBe('none')
  await page.mouse.up()
})

test('document follows the system while nested themes and portals stay local', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    await expect(page.getByLabel('Document theme')).toHaveText(colorScheme)
    await expect(page.getByText('Dark section')).toBeVisible()
    await expect(page.getByText('Light section')).toBeVisible()
    await expect(page.getByText('Wrong section')).toBeHidden()
    await page.getByRole('button', { name: 'Scoped menu' }).click()
    await expect(page.getByRole('menuitem', { name: 'Scoped item' })).toHaveCSS(
      'color-scheme',
      'light',
    )
    await page.keyboard.press('Escape')
  }
  await page.evaluate('document.documentElement.dataset.theme = "light"')
  await expect(page.getByLabel('Document theme')).toHaveText('light')
})
