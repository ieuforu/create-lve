import { expect, test } from '@playwright/test'

test('window scroll restores by history entry even when two visits share a URL', async ({
  page,
}) => {
  const firstA = 480
  const b = 960
  const secondA = 1440

  await page.goto('/scroll?id=a')
  const documentStart = await page.evaluate('performance.timeOrigin')

  async function checkPage(id: 'a' | 'b', top: number) {
    await expect(page).toHaveURL(`/scroll?id=${id}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Page ${id.toUpperCase()}`)
    // The links must keep us in the same document.
    expect(await page.evaluate('performance.timeOrigin')).toBe(documentStart)
    await expect.poll(() => page.evaluate<number>('window.scrollY')).toBe(top)
  }

  async function scrollTo(top: number) {
    // Allow the scroll event to reach the router before navigating away.
    const actual = await page.evaluate<number>(`new Promise(resolve => {
      window.scrollTo({ top: ${top}, behavior: 'instant' })
      requestAnimationFrame(() => resolve(window.scrollY))
    })`)
    expect(actual).toBe(top)
  }

  await checkPage('a', 0)
  // Chromium can restore the correct offsets on its own if Router restoration is off.
  expect(await page.evaluate('history.scrollRestoration')).toBe('manual')
  await scrollTo(firstA)
  await page.getByRole('link', { name: 'Open B' }).click()
  await checkPage('b', 0)
  await scrollTo(b)
  await page.getByRole('link', { name: 'Open A' }).click()
  await checkPage('a', 0)
  await scrollTo(secondA)

  await page.goBack()
  await checkPage('b', b)
  await page.goBack()
  await checkPage('a', firstA)
  await page.goForward()
  await checkPage('b', b)
  await page.goForward()
  await checkPage('a', secondA)
})
