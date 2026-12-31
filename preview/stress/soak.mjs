import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const [, , origin, count = '30'] = process.argv
const cycles = Number(count)
if (!origin || !Number.isSafeInteger(cycles) || cycles < 10) {
  throw new Error('Usage: node soak.mjs URL [cycles >= 10]')
}

const rooms = ['a', 'b', 'c']
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(10_000)
  let pageError
  page.on('pageerror', (error) => {
    pageError ??= error
  })
  const cdp = await page.context().newCDPSession(page)
  const lastRow = (room) => page.locator(`article[data-mid="${room}-999"]`)

  async function sample() {
    const { usedSize } = await cdp.send('Runtime.getHeapUsage')
    const counters = await cdp.send('Memory.getDOMCounters')
    return { heapBytes: usedSize, ...counters }
  }

  await page.goto(`${origin}/stress?room=a`)
  await lastRow('a').waitFor({ state: 'attached' })

  // Two full warmup rounds. Cycle zero is the baseline with all three caches populated.
  for (let cycle = -1; cycle <= cycles; cycle++) {
    const navMs = []
    async function navigate(room) {
      const start = performance.now()
      await page.getByTestId(`room-${room}`).click()
      await lastRow(room).waitFor({ state: 'attached' })
      navMs.push(Math.round(performance.now() - start))
    }

    for (const room of rooms) {
      if (room !== 'a') await navigate(room)
      await page.getByTestId('start').click()
    }
    const ready = await page.waitForFunction(
      (ids) =>
        ids.every((id) => {
          const { status, seq } = window.__stress.task(id)
          return status === 'running' && seq > 0
        }),
      rooms,
    )
    await ready.dispose()

    for (const room of ['c', 'b', 'a']) {
      if (room !== 'c') await navigate(room)
      await page.getByTestId('cancel').click()
    }
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    )
    if (pageError) throw pageError
    const tasks = await page.evaluate(
      (ids) => Object.fromEntries(ids.map((id) => [id, window.__stress.task(id)])),
      rooms,
    )
    for (const room of rooms) {
      assert.equal(tasks[room].status, 'cancelled')
      assert.ok(tasks[room].seq > 0)
    }
    const rows = await page.locator('article[data-mid^="a-"]').count()
    assert.equal(rows, 1000)
    const beforeGC = await sample()
    await cdp.send('HeapProfiler.collectGarbage')
    const afterGC = await sample()
    console.log(
      JSON.stringify({
        version: browser.version(),
        warmup: cycle <= 0,
        cycle,
        cycles,
        navMs,
        beforeGC,
        afterGC,
        tasks,
        rows,
      }),
    )
  }
  // Some routers persist scroll positions on pagehide. Measure storage separately from JS heap.
  const historyEntries = await page.evaluate(() => history.length)
  await page.reload()
  const storage = await page.evaluate(() =>
    Object.entries(sessionStorage).map(([key, value]) => ({
      key,
      bytes: new TextEncoder().encode(value).length,
    })),
  )
  console.error(JSON.stringify({ historyEntries, storage }))
} finally {
  await browser.close()
}
