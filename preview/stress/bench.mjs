import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const [, , url, count = '4'] = process.argv
const pairs = Number(count)
assert(url && Number.isSafeInteger(pairs) && pairs > 0, 'Usage: node bench.mjs URL [pairs]')
const cpuRate = Number(process.env.STRESS_CPU_RATE ?? 1)
assert(Number.isFinite(cpuRate) && cpuRate >= 1, 'STRESS_CPU_RATE must be at least 1')
const input = 'keyboard'
const viewport = { width: 1280, height: 800 }
const round = (n) => Math.round(n * 100) / 100
function median(values) {
  const sorted = values.toSorted((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return (sorted[mid] + sorted[sorted.length - 1 - mid]) / 2
}

async function cpu(session) {
  const { metrics } = await session.send('Performance.getMetrics')
  return Object.fromEntries(metrics.map(({ name, value }) => [name, value]))
}

// Runs in a new document for each trial. Exclude navigation and initial mounting.
async function instrument() {
  const output = document.querySelector('[data-testid="output"]')
  const draft = document.querySelector('[data-testid="draft"]')
  await document.fonts.ready
  const idle = []
  for (let i = 0; i <= 30; i++) idle.push(await new Promise(requestAnimationFrame))
  const result = {
    idle: idle.slice(1).map((time, i) => time - idle[i]),
    gaps: [],
    keys: [],
    keysDuringStream: 0,
    hidden: document.hidden,
  }
  window.__bench = result
  document.addEventListener('visibilitychange', () => {
    result.hidden ||= document.hidden
  })
  function onKey(event) {
    if (event.key !== 'Enter') {
      if (output.dataset.status === 'running') result.keysDuringStream++
      // A callback before paint, not a presentation timestamp or INP.
      requestAnimationFrame(() => result.keys.push(performance.now() - event.timeStamp))
      return
    }
    const before = { ...window.__stress.stats() }
    const start = performance.now()
    let last
    let settling = false
    function frame() {
      const now = performance.now()
      if (last === undefined) result.firstFrameMs = now - start
      else result.gaps.push(now - last)
      last = now
      if (settling) {
        const after = window.__stress.stats()
        result.row = after.row - before.row
        result.output = after.output - before.output
        result.elapsedMs = now - start
        result.status = output.dataset.status
        result.seq = Number(output.dataset.seq)
        result.text = output.textContent
        result.value = draft.value
        return
      }
      settling = output.dataset.status !== 'running'
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  draft.addEventListener('keydown', onKey, true)
}

let reference
async function measure(page, mode) {
  page.setDefaultTimeout(20_000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const session = await page.context().newCDPSession(page)
  if (cpuRate > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: cpuRate })
  await session.send('Performance.enable')
  await page.goto(`${url}/stress?room=a&mode=${mode}`)
  await page.getByTestId('draft').focus()
  assert.equal(await page.locator('article[data-mid]').count(), 1000)
  await page.evaluate(instrument)
  const before = await cpu(session)
  await page.keyboard.press('Enter')
  await page.waitForFunction(
    () =>
      window.__bench.status ||
      Number(document.querySelector('[data-testid="output"]').dataset.seq) > 0,
  )
  await page.keyboard.type(input)
  await page.waitForFunction(() => window.__bench.status, null, { timeout: 120_000 })
  const after = await cpu(session)
  const { idle, gaps, keys, value, text, ...data } = await page.evaluate(() => window.__bench)
  assert.deepEqual(errors, [])
  assert.equal(data.status, 'done')
  assert.equal(data.seq, 800)
  reference ??= text
  assert(text && text === reference, 'Empty or mismatched output')
  assert(data.row >= 0 && data.output > 0, 'Invalid commit counters')
  assert.equal(data.hidden, false)
  assert.equal(value, input)
  assert.equal(data.keysDuringStream, input.length)
  assert.equal(keys.length, input.length)
  const interval = median(idle)
  assert(interval > 0 && gaps.length > 0)
  gaps.sort((a, b) => a - b)
  function delta(name) {
    const seconds = after[name] - before[name]
    assert(seconds >= 0, `Missing or invalid CDP metric: ${name}`)
    return round(seconds * 1000)
  }
  return {
    ...data,
    elapsedMs: round(data.elapsedMs),
    firstFrameMs: round(data.firstFrameMs),
    idleFrameMs: round(interval),
    frames: gaps.length,
    p95FrameMs: gaps.length >= 20 ? round(gaps[Math.ceil(gaps.length * 0.95) - 1]) : null,
    maxFrameMs: round(gaps.at(-1)),
    longFramePct: round((100 * gaps.filter((gap) => gap > 2 * interval).length) / gaps.length),
    maxKeyToRafMs: round(Math.max(...keys)),
    taskMs: delta('TaskDuration'),
    scriptMs: delta('ScriptDuration'),
    layoutMs: delta('LayoutDuration'),
  }
}

const browser = await chromium.launch()
const log = (data) => console.log(JSON.stringify({ chromium: browser.version(), cpuRate, ...data }))
const results = []
try {
  for (let pair = 0; pair <= pairs; pair++) {
    const trials = {}
    for (const mode of pair % 2 ? ['base', 'live'] : ['live', 'base']) {
      const label = { phase: pair ? 'sample' : 'warmup', pair, mode }
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
      try {
        trials[mode] = await measure(page, mode)
        log({ ...label, ...trials[mode] })
      } catch (error) {
        log({ ...label, error: error.message })
        throw error
      } finally {
        await page.close()
      }
    }
    if (pair) results.push(trials)
  }
  const medianLiveOverBase = {}
  for (const key of ['elapsedMs', 'taskMs', 'scriptMs', 'layoutMs', 'output']) {
    const ratios = results.map(({ base, live }) => live[key] / base[key])
    medianLiveOverBase[key] = ratios.every(Number.isFinite) ? round(median(ratios)) : null
  }
  log({ phase: 'summary', pairs, viewport, medianLiveOverBase })
} finally {
  await browser.close()
}
