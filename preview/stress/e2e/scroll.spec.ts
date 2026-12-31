import { expect, test, type Locator } from '@playwright/test'

function expectAtBottom(feed: Locator) {
  const gap = () =>
    feed.evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop))
  return expect.poll(gap).toBeLessThanOrEqual(2)
}

function scrollTop(feed: Locator): Promise<number> {
  return feed.evaluate((el) => el.scrollTop)
}

test('streaming follows the bottom, pauses while reading and resumes on scroll back', async ({
  page,
}) => {
  await page.goto('/stress?room=a')
  const feed = page.getByTestId('feed')
  const jump = page.getByTestId('jump')
  const height = () => feed.evaluate((el) => el.scrollHeight)
  await expectAtBottom(feed)
  const initial = await height()
  await page.getByTestId('start').click()
  await expect.poll(height).toBeGreaterThan(initial + 120)
  await expectAtBottom(feed)

  await feed.evaluate((el) => el.scrollBy(0, -720))
  await expect(jump).toBeVisible()
  const reading = await scrollTop(feed)
  const paused = await height()
  await expect.poll(height).toBeGreaterThan(paused + 120)
  expect(Math.abs((await scrollTop(feed)) - reading)).toBeLessThanOrEqual(1)

  await feed.evaluate((el) => el.scrollTo(0, el.scrollHeight))
  await expect(jump).toBeHidden()
  const resumed = await height()
  await expect.poll(height).toBeGreaterThan(resumed + 120)
  await expectAtBottom(feed)
})

test('each room restores its own reading position until the reader jumps to the end', async ({
  page,
}) => {
  await page.goto('/stress?room=a')
  const feed = page.getByTestId('feed')
  const jump = page.getByTestId('jump')
  const a = feed.locator('[data-mid="a-263"]')
  const b = feed.locator('[data-mid="b-751"]')
  await expectAtBottom(feed)
  await a.scrollIntoViewIfNeeded()
  await expect(jump).toBeVisible()
  const first = await scrollTop(feed)
  await page.getByTestId('room-b').click()
  await expect(b).toBeAttached()
  await expectAtBottom(feed)
  await b.scrollIntoViewIfNeeded()
  await expect(jump).toBeVisible()
  const second = await scrollTop(feed)

  await page.getByTestId('room-a').click()
  await expect(a).toBeInViewport()
  expect(Math.abs((await scrollTop(feed)) - first)).toBeLessThanOrEqual(1)
  await jump.click()
  await expectAtBottom(feed)
  await page.getByTestId('room-b').click()
  await expect(b).toBeInViewport()
  expect(Math.abs((await scrollTop(feed)) - second)).toBeLessThanOrEqual(1)
  await page.getByTestId('room-a').click()
  await expect(a).toBeAttached()
  await expectAtBottom(feed)
})
