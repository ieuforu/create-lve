import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/*', (route) => route.fulfill({ json: 'Ready' }))
  await page.goto('/contracts')
})

test('type roles retain their size, leading and weight with a color utility and larger text', async ({
  page,
}) => {
  const sample = page.getByTestId('type-scale')
  for (const scale of [1, 1.25]) {
    await page.evaluate(`document.documentElement.style.fontSize = "${scale * 100}%"`)
    for (const [role, size, line, weight] of [
      ['heading', 24, 28, 600],
      ['title', 18, 26, 600],
      ['subtitle', 16, 24, 600],
      ['body', 16, 24, 400],
      ['description', 14, 20, 400],
      ['label', 14, 20, 500],
      ['caption', 12, 18, 400],
      ['code', 13, 20, 400],
    ] as const) {
      const text = sample.locator('[data-type="' + role + '"]')
      await expect(text).toHaveCSS('font-size', scale * size + 'px')
      await expect(text).toHaveCSS('line-height', scale * line + 'px')
      await expect(text).toHaveCSS('font-weight', String(weight))
      await expect(text).toHaveCSS('letter-spacing', 'normal')
    }
    expect(
      await page.evaluate(
        `[...document.querySelectorAll('[data-type]')].every(el => el.scrollWidth <= el.clientWidth)`,
      ),
    ).toBe(true)
  }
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
      for (const [size, px, line] of [
        ['sm', 28, 20],
        ['default', 32, 20],
        ['lg', 36, 20],
      ] as const) {
        const row = page.getByTestId(size)
        await expect(page.getByRole('button', { name: 'Compact ' + size })).toHaveCSS(
          'line-height',
          line + 'px',
        )
        const icon = row.getByRole('button', { name: 'Add ' + size })
        await expect(icon).toHaveCSS('width', px + 'px')
        await expect(icon).toHaveCSS('height', px + 'px')
        await expect(icon.locator('svg')).toHaveCSS('width', '16px')
        for (const role of ['textbox', 'combobox'] as const) {
          const field = row.getByRole(role)
          await expect(field).toHaveCSS('min-height', px + 'px')
          await expect(field).toHaveCSS('line-height', line + 'px')
          await expect(field).toHaveCSS('height', px + 'px')
          if (role === 'textbox') {
            await expect(field).toHaveCSS('border-radius', '8px')
            const inset = { sm: 10, default: 12, lg: 12 }[size]
            await expect(field).toHaveCSS('padding-inline-start', inset - 1 + 'px')
          } else {
            const radius = await page.evaluate(
              `parseFloat(getComputedStyle(document.querySelector('[data-testid="${size}"] [role="combobox"]')).borderTopLeftRadius)`,
            )
            expect(radius).toBeGreaterThanOrEqual(px / 2)
            const inset = { sm: 13, default: 16, lg: 16 }[size]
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
      const trigger = page.getByRole('combobox', { name: 'Select sm' })
      await trigger.hover()
      await expect(trigger).toHaveCSS('border-color', String(border))
      await page.keyboard.press('Tab')
      await expect(trigger).toBeFocused()
      await expect(trigger).toHaveCSS('outline-style', 'solid')
      await expect(trigger).toHaveCSS('outline-color', String(border))
      await trigger.press('Space')
      await expect(page.getByRole('listbox')).toBeVisible()
      await expect(trigger).toHaveCSS('border-color', String(border))
      await page.keyboard.press('Escape')
      const long = page.getByRole('button', { name: /VeryLong/ })
      expect((await long.boundingBox())?.height).toBeGreaterThan(36)
      expect(await page.evaluate('document.documentElement.scrollWidth')).toBeLessThanOrEqual(320)
    },
  )
}

test('selected outline actions keep distinct press feedback in nested themes unless disabled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const fills = new Set<string>()
  for (const scheme of ['dark', 'light']) {
    const region = `[data-theme="${scheme}"] > [data-testid="selected-actions"]`
    for (const state of ['enabled', 'disabled']) {
      const selector = `${region} button:${state}`
      const action = page.locator(selector)
      const fill = () =>
        page.evaluate<string>(
          `getComputedStyle(document.querySelector('${selector}'), '::before').backgroundColor`,
        )
      await expect(action).toBeVisible()
      const rest = await fill()
      if (state === 'enabled') fills.add(rest)
      // Disabled actions intentionally ignore pointer events. Move over the same bounds.
      await action.hover({ force: state === 'disabled' })
      const hover = await fill()
      await page.mouse.down()
      const active = await fill()
      await page.mouse.move(0, 0)
      await page.mouse.up()
      expect(await fill()).toBe(rest)
      await expect(action).toHaveAttribute('aria-pressed', 'true')
      expect(new Set([rest, hover, active]).size).toBe(state === 'disabled' ? 1 : 3)
    }
  }
  expect(fills.size).toBe(2)
})

test('segmented tracks align with buttons and follow keyboard selection', async ({ page }) => {
  for (const [name, height] of [
    ['Period', 32],
    ['Small period', 28],
    ['Compact period', 28],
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
  await expect(options.first()).toHaveCSS('height', '32px')
  const check = menu
    .getByRole('option', { name: 'A', selected: true })
    .locator('[data-icon="check"]')
  await expect(check).toBeVisible()
  await expect(check).toHaveAttribute('aria-hidden', 'true')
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
  await select.click()
  await options.first().click()
  await expect(select).toBeFocused()
  await expect(select).toHaveCSS('outline-style', 'none')
  await page.keyboard.press('Space')
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
  await expect(select).toHaveCSS('outline-style', 'solid')
})

test('choice controls keep their visual sizes and respond through the label', async ({ page }) => {
  const toggle = page.getByRole('switch')
  await expect(toggle).toHaveCSS('width', '32px')
  await expect(toggle).toHaveCSS('height', '19px')
  await expect(toggle.locator('[data-slot=switch-thumb]')).toHaveCSS('width', '13px')
  await expect(page.getByRole('radio', { name: 'Red' })).toHaveCSS('width', '16px')
  const alerts = page.getByRole('checkbox', { name: 'Alerts' })
  await expect(alerts).toHaveCSS('width', '18px')
  await page.getByText('Alerts', { exact: true }).click()
  await expect(alerts).toBeChecked()
})

test('keyboard toggles, radio navigation and selection work without pointer input', async ({
  page,
}) => {
  for (const role of ['checkbox', 'switch'] as const) {
    const control =
      role === 'checkbox' ? page.getByRole('checkbox', { name: 'Alerts' }) : page.getByRole(role)
    await control.press('Space')
    await expect(control).toBeChecked()
  }
  await page.getByRole('radio', { name: 'Red' }).press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Blue' })).toBeChecked()
  const select = page.getByRole('combobox', { name: 'Select default' })
  const list = page.getByRole('listbox')
  await select.press('Enter')
  await expect(list).toBeHidden()
  await select.press('Space')
  await expect(list).toBeVisible()
  // Base UI can mount the list a frame before it moves focus off the trigger.
  await expect(list.getByRole('option', { name: 'A' })).toBeFocused()
  await page.keyboard.press('End')
  await expect(list.getByRole('option', { name: 'B' })).toBeFocused()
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
  await expect(close).toHaveCSS('width', '32px')
  await expect(close.locator('[data-icon="close"]')).toHaveAttribute('aria-hidden', 'true')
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
  for (const [size, px, gutter] of [
    ['sm', 24, 9],
    ['default', 28, 12],
    ['lg', 32, 12],
  ] as const) {
    const button = page.getByRole('button', { name: 'Compact ' + size })
    await expect(button).toHaveCSS('height', px + 'px')
    await expect(button).toHaveCSS('padding-left', gutter + 'px')
  }
  await expect(page.getByRole('button', { name: 'Reset size' })).toHaveCSS('height', '32px')
  await expect(page.getByRole('button', { name: 'Save changes' })).toHaveCSS('height', '32px')
  await expect(page.getByLabel('Compact input')).toHaveCSS('min-height', '28px')
  const body = page.getByText('Compact region')
  await expect(body).toHaveCSS('font-size', '16px')
  await expect(body).toHaveClass(/text-muted-foreground/)
  await page.getByRole('button', { name: 'Compact menu' }).click()
  await expect(page.getByRole('menuitem', { name: 'Compact item' })).toHaveCSS('height', '28px')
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
    for (const [size, height] of [
      ['sm', 28],
      ['default', 32],
      ['lg', 36],
    ] as const) {
      const input = page.getByLabel('Name ' + size)
      await expect(input).toHaveCSS('font-size', '16px')
      await expect(input).toHaveCSS('line-height', '20px')
      await expect(input).toHaveCSS('height', height + 'px')
    }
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
    await expect(page.getByRole('button', { name: 'Compact default' })).toHaveCSS('height', '32px')
    await expect(page.getByLabel('Compact input')).toHaveCSS('font-size', '16px')
    await page.getByRole('button', { name: 'Compact menu' }).tap()
    await expect(page.getByRole('menuitem', { name: 'Compact item' })).toHaveCSS('height', '32px')
  })
})

test('only the button surface responds to pressure and icons align with labels', async ({
  page,
}) => {
  const add = page.getByRole('button', { name: 'Add 2 files' })
  const icon = add.locator('[data-icon="plus"]')
  await expect(icon).toHaveAttribute('aria-hidden', 'true')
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
  const label = await add.locator('span').boundingBox()
  if (!before || !label) throw new Error('Expected a visible button icon and label')
  expect(label.height).toBe(20)
  expect(label.y + label.height / 2).toBe(before.y + before.height / 2)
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

test('notice actions wrap under the copy and changing the image preserves avatar geometry', async ({
  page,
}) => {
  const panel = page.getByTestId('notice')
  const title = panel.getByText('Image unavailable')
  const load = panel.getByRole('button', { name: 'Load image' })
  const avatar = panel.getByRole('img', { name: 'Mei Chen' })
  await expect(avatar).toHaveText('MC')
  await expect(panel.getByRole('img', { name: '1,200 more members' })).toHaveText('+1k')
  await expect(avatar).toHaveCSS('width', '40px')
  await page.setViewportSize({ width: 900, height: 780 })
  const wide = await title.boundingBox()
  expect((await load.boundingBox())!.x).toBeGreaterThan(wide!.x + wide!.width)
  await page.setViewportSize({ width: 320, height: 780 })
  const narrow = await title.boundingBox()
  const wrapped = await load.boundingBox()
  expect(wrapped!.x).toBeCloseTo(narrow!.x, 0)
  expect(wrapped!.y).toBeGreaterThan(narrow!.y + narrow!.height)
  await load.press('Enter')
  await expect(avatar.locator('img')).toHaveCSS('opacity', '1')
  await expect(avatar).toHaveText('')
  await expect(avatar).toHaveCSS('height', '40px')
  await panel.getByRole('button', { name: 'Remove image' }).press('Space')
  await expect(avatar).toHaveText('MC')
  await expect(avatar.locator('img')).toHaveCSS('opacity', '0')
})

test('badge and actions share text edges in either direction', async ({ page }) => {
  const group = page.getByTestId('actions')
  const badge = group.locator('[data-slot=badge]')
  const action = group.getByRole('button')
  const link = group.getByRole('link', { name: 'View home' })
  const disabled = group.getByRole('link', { name: 'Unavailable link' })
  await expect(badge).toHaveCSS('height', '24px')
  await expect(badge.locator('svg')).toHaveCSS('width', '16px')
  for (const dir of ['ltr', 'rtl']) {
    await group.evaluate((el, dir) => (el.dir = dir), dir)
    for (const [control, edge] of [
      [badge, 'start'],
      [action, 'start'],
      [link, 'end'],
    ] as const) {
      const inset = await control.evaluate((el, edge) => {
        const style = el.ownerDocument.defaultView!.getComputedStyle(el)
        return edge === 'start'
          ? [style.marginInlineStart, style.paddingInlineStart]
          : [style.marginInlineEnd, style.paddingInlineEnd]
      }, edge)
      expect(parseFloat(inset[1])).toBeGreaterThan(0)
      expect(parseFloat(inset[0])).toEqual(-parseFloat(inset[1]))
    }
  }
  await expect(disabled).toHaveAttribute('aria-disabled', 'true')
  expect(await disabled.getAttribute('href')).toBeNull()
  await disabled.evaluate((el) => el.click())
  await expect(page).toHaveURL(/\/contracts$/)
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  const popup = page.waitForEvent('popup')
  await link.press('Enter')
  const tab = await popup
  await tab.waitForLoadState()
  expect(new URL(tab.url()).pathname).toBe('/')
  expect(await tab.evaluate('window.opener === null')).toBe(true)
  await tab.close()
})

test('a mixed checkbox resolves to a checked form value with Space', async ({ page }) => {
  const form = page.getByTestId('details')
  const box = form.getByRole('checkbox', { name: 'All files' })
  await expect(box).toHaveAttribute('aria-checked', 'mixed')
  await expect(form.locator('input[name=files]')).not.toBeChecked()
  await box.press('Space')
  await expect(box).toBeChecked()
  await expect(form.locator('input[name=files]')).toBeChecked()
  await box.press('Space')
  await expect(box).not.toBeChecked()
})

test('highlighted code stays text and supports manual copy', async ({ page }) => {
  await page.evaluate(`Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: async text => { window.copied = text } }
  })`)
  const form = page.getByTestId('details')
  const source = 'const title = "<script>demo</script>"\n'
  await expect(form.locator('code [data-token=keyword]')).toHaveText('const')
  expect(await form.locator('code').textContent()).toBe(source)
  await expect(form.locator('script')).toHaveCount(0)
  const copy = form.getByRole('button', { name: 'Copy code' })
  await copy.press('Enter')
  await expect(form.getByRole('status')).toHaveText('Copied')
  expect(await page.evaluate('window.copied')).toBe(source)
  await expect(form.getByRole('status')).toBeEmpty()
  await page.evaluate("Object.defineProperty(navigator, 'clipboard', { value: undefined })")
  await copy.press('Enter')
  await expect(form.getByRole('status')).toHaveText('Selected')
  // Chromium omits a trailing newline in the rendered Selection string.
  expect(await page.evaluate('getSelection().getRangeAt(0).toString()')).toBe(source)
})

test('date picker moves across leap day and commits only on selection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const form = page.getByTestId('details')
  const trigger = form.getByRole('button', { name: /Due date,/ })
  const field = form.locator('input[name=due]')
  await trigger.press('Space')
  const calendar = page.getByRole('dialog', { name: 'Due date' })
  await expect(calendar).toHaveCSS('width', '234px')
  await expect(calendar.locator('[data-date="2024-01-31"]')).toHaveCSS('width', '30px')
  await expect(calendar.locator('[data-date="2024-01-31"]')).toBeFocused()
  await expect(calendar.locator('[data-date="2023-12-31"]')).toHaveCount(0)
  await expect(calendar.locator('[data-date="2024-01-01"]')).toBeEnabled()
  await expect(calendar.getByRole('button', { name: 'Today' })).toBeDisabled()
  await page.keyboard.press('PageDown')
  await expect(calendar.locator('[data-date="2024-02-29"]')).toBeFocused()
  await expect(field).toHaveValue('2024-01-31')
  await page.keyboard.press('Enter')
  await expect(field).toHaveValue('2024-02-29')
  await expect(trigger).toBeFocused()
  await page.evaluate("document.documentElement.style.fontSize = '200%'")
  await trigger.press('ArrowDown')
  const leapDay = calendar.locator('[data-date="2024-02-29"]')
  await expect(leapDay).toBeFocused()
  await expect(leapDay).toBeInViewport({ ratio: 1 })
  await expect(leapDay).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await expect(field).toHaveValue('2024-02-29')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(leapDay).toBeFocused()
  await expect(leapDay).toHaveCSS('outline-style', 'none')
  await calendar.getByRole('button', { name: 'Clear' }).click()
  await expect(field).toHaveValue('')
})
