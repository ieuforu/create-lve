const opener = (page) => page.locator('#stage [aria-haspopup="dialog"]')
const panel = (page) => page.getByRole('dialog')
const outcome = (page) =>
  page.evaluate(() => ({
    events: window.events,
    open:
      document.querySelector('#stage [aria-haspopup="dialog"]').getAttribute('aria-expanded') ===
      'true',
  }))
async function returnedFocus(page) {
  // Radix restores focus in a task after it unmounts the exiting popup.
  await page.locator('[role=dialog]').waitFor({ state: 'detached' })
  return opener(page).evaluate(
    (button) =>
      new Promise((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => resolve(document.activeElement === button)),
        ),
      ),
  )
}
const day = (page, side, month, date) =>
  side === 'official'
    ? panel(page)
        .locator('[data-calendar]')
        .filter({ hasText: month + ' 2024' })
        .getByRole('button', { name: String(date), exact: true })
    : side === 'solid'
      ? panel(page).getByRole('gridcell', {
          name: new RegExp(', ' + month + ' ' + date + ', 2024$'),
        })
      : panel(page).getByRole('button', { name: month + ' ' + date + ', 2024', exact: true })
const next = (page, side) =>
  side === 'official'
    ? panel(page).getByRole('button', { name: '', exact: true }).nth(1)
    : panel(page).getByRole('button', { name: 'Next month' })

async function cancel(page) {
  await page.keyboard.press('Escape')
  const returned = await returnedFocus(page)
  return { ...(await outcome(page)), returned }
}

export const cases = [
  {
    fixture: 'due',
    name: 'DatePicker • Space opens and Escape returns focus',
    async run(page) {
      await opener(page).press('Space')
      await panel(page).waitFor()
      await page.waitForFunction(() => document.activeElement?.closest('[role=dialog]'))
      return cancel(page)
    },
  },
  {
    fixture: 'due',
    name: 'DatePicker • ArrowDown opens the calendar',
    async run(page) {
      await opener(page).press('ArrowDown')
      return outcome(page)
    },
  },
  {
    fixture: 'due',
    name: 'DatePicker • Enter on the focused trigger',
    async run(page, side) {
      await opener(page).press('Enter')
      // Wait for the lazy calendar to finish loading before reading the trigger.
      if (side === 'solid')
        await page.locator('#stage [aria-busy=true]').waitFor({ state: 'detached' })
      return outcome(page)
    },
  },
  {
    fixture: 'due',
    name: 'DatePicker • January to leap day commits and closes',
    async run(page, side) {
      await opener(page).click()
      await next(page, side).click()
      await day(page, side, 'February', 29).click()
      const returned = await returnedFocus(page)
      return { ...(await outcome(page)), returned }
    },
  },
  {
    fixture: 'due',
    name: 'DatePicker • Both boundary days are inclusive',
    async run(page, side) {
      await opener(page).click()
      const enabled = (month, n) => day(page, side, month, n).isEnabled()
      const first = [await enabled('January', 19), await enabled('January', 20)]
      await next(page, side).click()
      await day(page, side, 'February', 29).waitFor()
      await next(page, side).click()
      return {
        first,
        last: [await enabled('March', 20), await enabled('March', 21)],
        forward: await next(page, side).isEnabled(),
      }
    },
  },
  {
    fixture: 'due',
    name: 'DatePicker • Clear a selection without opening',
    async run(page) {
      const action = page.getByRole('button', { name: 'Clear current value', exact: true })
      await opener(page).hover()
      if (await action.isVisible()) await action.click()
      return outcome(page)
    },
  },
  {
    fixture: 'period',
    name: 'DateRangePicker • Discard draft with Escape',
    async run(page, side) {
      await opener(page).click()
      await day(page, side, 'February', 21).click()
      const draft = await outcome(page)
      return { draft, cancel: await cancel(page) }
    },
  },
  {
    fixture: 'period',
    name: 'DateRangePicker • An earlier second click',
    async run(page, side) {
      await opener(page).click()
      await day(page, side, 'February', 27).click()
      await day(page, side, 'February', 23).click()
      return outcome(page)
    },
  },
  {
    fixture: 'period',
    name: 'DateRangePicker • Seven-day cap includes the start',
    async run(page, side) {
      await opener(page).click()
      await day(page, side, 'February', 21).click()
      return {
        last: await day(page, side, 'February', 27).isEnabled(),
        over: await day(page, side, 'February', 28).isEnabled(),
        ...(await outcome(page)),
      }
    },
  },
  {
    fixture: 'period',
    name: 'DateRangePicker • Commit an interval and inspect popup',
    async run(page, side) {
      await opener(page).click()
      await day(page, side, 'February', 23).click()
      await day(page, side, 'February', 29).click()
      return outcome(page)
    },
  },
  {
    fixture: 'period',
    name: 'DateRangePicker • Shortcut updates values and caption',
    dark: true,
    async run(page) {
      await opener(page).click()
      await panel(page).getByRole('button', { name: 'Leap week' }).click()
      return {
        events: await page.evaluate(() => window.events),
        caption: await opener(page).innerText(),
      }
    },
  },
  {
    fixture: 'period',
    name: 'DateRangePicker • Touch selection of one day',
    touch: true,
    async run(page, side) {
      await opener(page).tap()
      const date = day(page, side, 'February', 29)
      await date.tap()
      const draft = await page.evaluate(() => window.events)
      await date.tap()
      return { draft, committed: await page.evaluate(() => window.events) }
    },
  },
]
