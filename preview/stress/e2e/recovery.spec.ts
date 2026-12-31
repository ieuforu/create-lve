import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/stress?room=a')
})

test('an interrupted stream resumes at its cursor and keeps prior text', async ({ page }) => {
  const output = page.getByTestId('output')
  await page.getByTestId('start').click()
  await expect(output).toHaveAttribute('data-seq', /^[1-9]\d*$/)
  await expect(await page.request.post('/api/control?room=a&action=cut')).toBeOK()
  await expect(output).toHaveAttribute('data-status', 'interrupted')
  const cursor = await output.getAttribute('data-seq')
  const prefix = (await output.textContent()) ?? ''
  expect(Number(cursor)).toBeGreaterThan(0)
  expect(Number(cursor)).toBeLessThan(800)
  expect(prefix.length).toBeGreaterThan(0)

  const request = page.waitForRequest('**/api/stream?*')
  await page.getByTestId('resume').click()
  expect(new URL((await request).url()).searchParams.get('after')).toBe(cursor)
  await expect(output).toHaveAttribute('data-status', 'done', { timeout: 20_000 })
  await expect(output).toHaveAttribute('data-seq', '800')
  const text = (await output.textContent()) ?? ''
  expect(text.startsWith(prefix)).toBe(true)
  const paragraph =
    '分析首屏性能时，先记录导航起点，再对照资源瀑布图，找出阻塞渲染的请求。将次要脚本延后，为关键图片预留空间，最后在低速网络下复测首屏展示时间。\n\n'
  expect(text).toBe(paragraph.repeat(100))
})

test('a 503 can be retried and cancellation freezes the partial response', async ({ page }) => {
  const output = page.getByTestId('output')
  await expect(await page.request.post('/api/control?room=a&action=fail')).toBeOK()
  const response = page.waitForResponse('**/api/stream?*')
  await page.getByTestId('start').click()
  expect((await response).status()).toBe(503)
  await expect(output).toHaveAttribute('data-status', 'failed')
  await expect(output).toHaveAttribute('data-seq', '0')
  await page.getByTestId('resume').click()
  await expect(output).toHaveAttribute('data-seq', /^[1-9]\d*$/)
  await page.getByTestId('cancel').click()
  await expect(output).toHaveAttribute('data-status', 'cancelled')
  const cursor = await output.getAttribute('data-seq')
  const text = await output.textContent()
  expect(Number(cursor)).toBeGreaterThan(0)
  expect(Number(cursor)).toBeLessThan(800)
  expect(text).toBeTruthy()
  // Let any pending render and the next batch of stream events reach the view.
  await page.evaluate(
    'new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))',
  )
  await expect(output).toHaveAttribute('data-status', 'cancelled')
  expect(await output.getAttribute('data-seq')).toBe(cursor)
  expect(await output.textContent()).toBe(text)
})
