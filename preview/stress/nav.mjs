import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const origin = process.argv[2]
const browser = await chromium.launch()
try {
  // Change order between CPU settings. Warm all three rooms before collecting samples.
  for (const [rate, size] of [
    [1, 1000],
    [1, 100],
    [4, 100],
    [4, 1000],
  ]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    await page.addInitScript((n) => {
      window.__stressRows = n
    }, size)
    await page.goto(origin + '/stress?room=a')
    const lastRow = (room) => page.locator('[data-mid="' + room + '-' + (size - 1) + '"]')
    await lastRow('a').waitFor({ state: 'attached' })
    assert.equal(await page.locator('article[data-mid]').count(), size)
    for (let n = 0; n < 27; n++) {
      const room = 'bca'[n % 3]
      const link = page.getByTestId('room-' + room)
      // Start in the page, excluding Playwright's actionability checks. Stop before paint.
      await link.evaluate(
        (el, id) => {
          window.sample = new Promise((resolve) =>
            el.addEventListener(
              'click',
              (event) => {
                function measure() {
                  const last = document.querySelector('[data-mid="' + id + '"]')
                  if (last && last.getBoundingClientRect().height > 0)
                    resolve(performance.now() - event.timeStamp)
                  else requestAnimationFrame(measure)
                }
                requestAnimationFrame(measure)
              },
              { capture: true, once: true },
            ),
          )
        },
        room + '-' + (size - 1),
      )
      await link.click()
      await lastRow(room).waitFor({ state: 'attached' })
      const duration = await page.evaluate(() => window.sample)
      assert(Number.isFinite(duration))
      assert.deepEqual(errors, [])
      console.log(
        JSON.stringify({
          chromium: browser.version(),
          rate,
          size,
          warmup: n < 3,
          room,
          duration: Math.round(duration * 10) / 10,
        }),
      )
    }
    await page.close()
  }
} finally {
  await browser.close()
}
