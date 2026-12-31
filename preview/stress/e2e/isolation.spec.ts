import { expect, test } from '@playwright/test'

test('a background reply leaves the active room’s history and output untouched', async ({
  page,
}) => {
  const stats = () => page.evaluate<{ row: number; output: number }>('window.__stress.stats()')
  const output = page.getByTestId('output')
  await page.goto('/stress?room=a')
  await expect(page.locator('article[data-mid="a-999"]')).toBeAttached()
  const initial = await stats()
  expect(initial.row).toBeGreaterThanOrEqual(1000)

  await page.getByTestId('start').click()
  await expect(output).toHaveAttribute('data-seq', /^[1-9]\d*$/)
  const running = await stats()
  expect(running.output).toBeGreaterThan(initial.output)
  expect(running.row).toBe(initial.row)

  await page.getByTestId('room-b').click()
  const rows = page.getByTestId('feed').locator('article[data-mid]')
  await expect(rows.last()).toHaveAttribute('data-mid', 'b-999')
  await expect(rows).toHaveCount(1000)
  const heights = await page.evaluate<number[]>(`
    [...document.querySelectorAll('[data-testid="feed"] article[data-mid^="b-"]')]
      .map(row => row.offsetHeight)
  `)
  expect(heights).toHaveLength(1000)
  expect(new Set(heights).size).toBeGreaterThan(1)
  await expect(output).toHaveAttribute('data-status', 'idle')
  const before = await stats()
  expect(before.row - running.row).toBeGreaterThanOrEqual(1000)
  const seq = () => page.evaluate<number>("window.__stress.task('a').seq")
  const atSwitch = await seq()
  await expect.poll(seq).toBeGreaterThan(atSwitch)
  await expect
    .poll(() => page.evaluate("window.__stress.task('a').status"), { timeout: 20000 })
    .toBe('done')
  await page.evaluate(
    'new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))',
  )
  expect(await stats()).toEqual(before)
  await expect(output).toBeEmpty()
  await page.getByTestId('room-a').click()
  await expect(output).toHaveAttribute('data-status', 'done')
  await expect(output).toHaveAttribute('data-seq', '800')
})
