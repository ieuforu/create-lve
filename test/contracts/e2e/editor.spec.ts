import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/*', (route) => route.fulfill({ json: 'Ready' }))
  await page.goto('/contracts')
  await expect(page.getByTestId('editor')).toBeVisible()
})

function submitted(page: Page, field: string) {
  return page.evaluate(
    `new FormData(document.querySelector('[data-testid=editor]')).getAll("${field}")`,
  )
}

test('clearing keeps the editor focused and multiline text grows within its bounds', async ({
  page,
}) => {
  const form = page.getByTestId('editor')
  const filter = form.getByRole('textbox', { name: 'Filter' })
  await form.getByRole('button', { name: 'Reset filter' }).click()
  await expect(filter).toBeFocused()
  await expect(filter).toHaveValue('')
  const notes = form.getByRole('textbox', { name: 'Notes' })
  const height = async () => (await notes.boundingBox())!.height
  const start = await height()
  await notes.fill('a\nb\nc\nd')
  const full = await height()
  expect(full).toBeGreaterThan(start)
  await notes.fill('Long line\n'.repeat(12))
  expect(await height()).toEqual(full)
  await notes.fill('')
  expect(await height()).toEqual(start)
})

test('keyboard edits preserve form values and skip disabled segments', async ({ page }) => {
  const form = page.getByTestId('editor')
  const tags = form.getByRole('textbox', { name: 'Keywords' })
  await expect(form.locator('[data-slot=tag-input]')).toHaveCSS('height', '40px')
  await expect(form.locator('[data-tag]').first()).toHaveCSS('height', '24px')
  await expect(form.locator('[data-slot=segmented-control]')).toHaveCSS('height', '32px')
  await expect(form.locator('[data-slot=segment-indicator]')).toHaveCSS('height', '28px')
  await tags.fill('设计')
  await tags.press('Enter')
  await tags.fill('Draft')
  await tags.press('Enter')
  expect(await submitted(page, 'keywords')).toEqual(['Draft', '设计'])
  await form.getByRole('button', { name: 'Daily' }).press('ArrowRight')
  const monthly = form.getByRole('button', { name: 'Monthly' })
  await expect(monthly).toBeFocused()
  await expect(monthly).toHaveAttribute('aria-pressed', 'false')
  expect(await submitted(page, 'unit')).toEqual(['day'])
  await monthly.press('Space')
  await expect(monthly).toHaveAttribute('aria-pressed', 'true')
  expect(await submitted(page, 'unit')).toEqual(['month'])
  await form.getByRole('slider', { name: 'Strength' }).press('ArrowRight')
  expect(await submitted(page, 'strength')).toEqual(['50'])
})

test('a range has a draft until the second endpoint is chosen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const trigger = page.getByTestId('editor').getByRole('button', { name: /^Period,/ })
  const panel = page.getByRole('dialog', { name: 'Period' })
  const original = ['2024-02-28', '2024-03-01']
  await trigger.press('Space')
  const date = (day: string) => panel.locator('[data-date="' + day + '"]')
  await date('2024-02-29').click()
  expect(await submitted(page, 'period')).toEqual(original)
  await expect(date('2024-02-22')).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(await submitted(page, 'period')).toEqual(original)
  await trigger.press('Space')
  await date('2024-02-29').click()
  await date('2024-02-23').click()
  expect(await submitted(page, 'period')).toEqual(['2024-02-23', '2024-02-29'])
  await trigger.click()
  await panel.getByRole('button', { name: 'Last week' }).click()
  expect(await submitted(page, 'period')).toEqual(['2024-03-25', '2024-03-31'])
})

test('Escape unwinds one menu at a time and returns to the opener', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Organize' })
  await trigger.press('ArrowDown')
  const sub = page.getByRole('menuitem', { name: 'Move into' })
  await sub.press('ArrowRight')
  const item = page.getByRole('menuitem', { name: 'Archive notes' })
  await expect(item).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(item).toBeHidden()
  await expect(sub).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})
