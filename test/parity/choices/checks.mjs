const readForm = (page) =>
  page.locator('form').evaluate((form) => Object.fromEntries(new FormData(form)))
const selected = (control) =>
  control.evaluate((el) => {
    if (el instanceof HTMLInputElement) return el.indeterminate ? 'mixed' : String(el.checked)
    return el.getAttribute('aria-checked') ?? el.getAttribute('aria-pressed')
  })
const focused = (control) => control.evaluate((el) => el === document.activeElement)
// Radix single toggles expose radio/checked. Base UI exposes button/pressed.
const option = (page, name) =>
  page.getByRole('radio', { name }).or(page.getByRole('button', { name }))
const handle = (page) => page.getByRole('slider')
const level = (page) =>
  handle(page).evaluate((el) =>
    el instanceof HTMLInputElement && el.type === 'range'
      ? el.value
      : el.getAttribute('aria-valuenow'),
  )
async function labelClick(page, name) {
  const label = page.locator('label').filter({ hasText: name })
  // Real pointer input also reaches disabled labels, unlike locator.click().
  const { x, y, width, height } = await label.boundingBox()
  await page.mouse.click(x + width - 5, y + height / 2)
}
async function advance(page, key) {
  const day = option(page, 'Day'),
    month = option(page, 'Month')
  await day.press(key)
  await month.evaluate(
    () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
  return { focused: await focused(month), selected: await selected(month) }
}

const events = (page) => page.evaluate(() => window.events)

export const cases = [
  {
    fixture: 'checks',
    name: 'Checkbox • label click updates the form',
    async run(page) {
      await labelClick(page, 'Export')
      return { form: await readForm(page), changes: await events(page) }
    },
  },
  {
    fixture: 'checks',
    name: 'Checkbox • mixed to checked to empty with Space',
    async run(page) {
      const box = page.getByRole('checkbox', { name: 'Access' })
      const before = await selected(box)
      await box.press('Space')
      const checked = await readForm(page)
      await box.press('Space')
      return { before, checked, empty: await readForm(page), changes: await events(page) }
    },
  },
  {
    fixture: 'checks',
    name: 'Checkbox • disabled label is inert and excluded from submission',
    async run(page) {
      const locked = page.getByRole('checkbox', { name: 'Locked' })
      await labelClick(page, 'Locked')
      return {
        disabled: await locked.isDisabled(),
        checked: await selected(locked),
        form: await readForm(page),
      }
    },
  },
  {
    fixture: 'switches',
    name: 'Switch • toggle by touching the label',
    touch: true,
    async run(page) {
      await page.getByText('Updates', { exact: true }).tap()
      return { checked: await selected(page.getByRole('switch')), form: await readForm(page) }
    },
  },
  {
    fixture: 'switches',
    name: 'Switch • rapid reversal during transition',
    dark: true,
    async run(page) {
      const control = page.getByRole('switch')
      await control.dblclick()
      return { checked: await selected(control), changes: await events(page) }
    },
  },
  {
    fixture: 'switches',
    name: 'Switch • keyboard Space and Enter',
    async run(page) {
      const control = page.getByRole('switch')
      await control.press('Space')
      await control.press('Enter')
      return {
        focus: await focused(control),
        changes: await events(page),
        form: await readForm(page),
      }
    },
  },
  {
    fixture: 'radios',
    name: 'RadioGroup • click label to change selection',
    async run(page) {
      await labelClick(page, 'Month')
      return { form: await readForm(page), changes: await events(page) }
    },
  },
  {
    fixture: 'radios',
    name: 'RadioGroup • skip disabled option with right arrow',
    async run(page) {
      return { month: await advance(page, 'ArrowRight'), form: await readForm(page) }
    },
  },
  {
    fixture: 'radios',
    name: 'RadioGroup • wrap backwards from first option',
    async run(page) {
      return { month: await advance(page, 'ArrowLeft'), form: await readForm(page) }
    },
  },
  {
    fixture: 'segments',
    name: 'SegmentedControl • tap the same segment twice',
    touch: true,
    async run(page) {
      const month = option(page, 'Month')
      await month.tap()
      await month.tap()
      return { changes: await events(page), selected: await selected(month) }
    },
  },
  {
    fixture: 'segments',
    name: 'SegmentedControl • when arrow navigation commits a value',
    async run(page) {
      const afterArrow = await advance(page, 'ArrowRight')
      await page.keyboard.press('Space')
      return {
        afterArrow,
        changes: await events(page),
        selected: await selected(option(page, 'Month')),
      }
    },
  },
  {
    fixture: 'segments',
    name: 'SegmentedControl • previous at start of group',
    async run(page) {
      return { month: await advance(page, 'ArrowLeft'), changes: await events(page) }
    },
  },
  {
    fixture: 'levels',
    name: 'Slider • arrow keys respect the configured step',
    async run(page) {
      await handle(page).press('ArrowUp')
      await page.keyboard.press('ArrowLeft')
      return { changes: await events(page), value: await level(page) }
    },
  },
  {
    fixture: 'levels',
    name: 'Slider • Home and End bound values',
    async run(page) {
      await handle(page).press('End')
      await page.keyboard.press('ArrowRight')
      const end = await level(page)
      await page.keyboard.press('Home')
      await page.keyboard.press('ArrowLeft')
      return { end, start: await level(page) }
    },
  },
  {
    fixture: 'levels',
    name: 'Slider • accelerated keyboard step',
    async run(page) {
      await handle(page).press('Shift+ArrowUp')
      return { changes: await events(page), value: await level(page) }
    },
  },
  {
    fixture: 'levels',
    name: 'Slider • drag from halfway to three quarters',
    dark: true,
    async run(page, side) {
      // At the initial midpoint the native range thumb is centered within the input.
      const selector =
        side === 'solid' ? 'input[type=range]' : '[data-slot=slider-thumb], [role=slider]'
      const thumb = page.locator(selector)
      // Radix measures the thumb after mounting and positions it on the next frame.
      await page.waitForFunction((selector) => {
        const stage = document.getElementById('stage').getBoundingClientRect()
        const handle = document.querySelector(selector).getBoundingClientRect()
        return Math.abs(stage.x + stage.width / 2 - handle.x - handle.width / 2) < 1
      }, selector)
      const { x, y, width, height } = await thumb.boundingBox()
      const travel = await page.locator('#stage').evaluate((el) => el.clientWidth)
      await page.mouse.move(x + width / 2, y + height / 2)
      await page.mouse.down()
      await page.mouse.move(x + width / 2 + travel / 4, y + height / 2, { steps: 12 })
      await page.mouse.up()
      return { value: await level(page), last: (await events(page)).at(-1) }
    },
  },
  {
    fixture: 'levels',
    name: 'Slider • update while typing without duplicate blur events',
    async run(page) {
      const input = page.getByRole('textbox')
      if (!(await input.count())) return { editable: false }
      await input.fill('6')
      await input.fill('65')
      // Observe the settled value after the 250 ms debounce, before blurring.
      await page.waitForTimeout(400)
      const value = await level(page)
      await input.press('Tab')
      return { editable: true, value, changes: await events(page) }
    },
  },
  {
    fixture: 'levels',
    name: 'Slider • edit and clamp the numeric value',
    async run(page) {
      const input = page.getByRole('textbox')
      if (!(await input.count())) return { editable: false }
      await input.fill('65')
      await input.press('Enter')
      const entered = await level(page)
      await input.fill('125')
      await input.press('Tab')
      return { editable: true, entered, clamped: await level(page) }
    },
  },
]
