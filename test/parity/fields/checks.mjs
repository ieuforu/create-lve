const textbox = (page) => page.getByRole('textbox')
const selection = (page) =>
  textbox(page).evaluate((el) => ({
    focused: document.activeElement === el,
    range: [el.selectionStart, el.selectionEnd],
    text: el.value.slice(el.selectionStart, el.selectionEnd),
  }))

async function replaceSelection(page) {
  await textbox(page).waitFor()
  const initial = await selection(page)
  await page.keyboard.type('Revised')
  return { initial, value: await textbox(page).inputValue() }
}

export const cases = [
  {
    fixture: 'email',
    name: 'Input • block an empty required field and focus the error',
    async run(page) {
      await page.getByRole('button', { name: 'Save' }).click()
      return textbox(page).evaluate((field) => ({
        missing: field.validity.valueMissing,
        focused: field.matches(':focus'),
        events: window.events,
      }))
    },
  },
  {
    fixture: 'email',
    name: 'Input • reject malformed email then submit the correction once',
    dark: true,
    async run(page) {
      const field = textbox(page)
      await field.fill('oops')
      await field.press('Enter')
      const rejected = await field.evaluate((el) => ({
        mismatch: el.validity.typeMismatch,
        events: window.events,
      }))
      await field.fill('alex@example.org')
      await field.press('Enter')
      return { rejected, events: await page.evaluate(() => window.events) }
    },
  },
  {
    fixture: 'editor',
    name: 'Input • edit at both adornments',
    async run(page) {
      const field = textbox(page)
      await field.click()
      await field.press('End')
      await page.getByText('From', { exact: true }).click()
      await page.keyboard.type('A ')
      await page.getByText('To', { exact: true }).click()
      await page.keyboard.type('!')
      return { value: await field.inputValue(), caret: await selection(page) }
    },
  },
  {
    fixture: 'editor',
    name: 'Input • double-click edge words and triple-click the field',
    async run(page) {
      const from = page.getByText('From', { exact: true })
      await from.dblclick()
      const first = await selection(page)
      await page.getByText('To', { exact: true }).dblclick()
      const last = await selection(page)
      await from.click({ clickCount: 3 })
      return { first, last, all: await selection(page) }
    },
  },
  {
    fixture: 'editor',
    name: 'Input • enter submits edited value, Tab leaves the field',
    async run(page) {
      const field = textbox(page)
      await field.fill('设计')
      await field.press('Enter')
      await field.press('Tab')
      return {
        events: await page.evaluate(() => window.events),
        focused: (await selection(page)).focused,
      }
    },
  },
  {
    fixture: 'permissionFields',
    name: 'Input • skip disabled, keep read-only value in form',
    async run(page) {
      await page.locator('#before').press('Tab')
      await page.keyboard.type('Z')
      return page.locator('#stage form').evaluate((form) => ({
        focused: document.activeElement.getAttribute('name'),
        fields: [...new FormData(form)],
        events: window.events,
      }))
    },
  },
  {
    fixture: 'clearField',
    name: 'Input • tap clear and return to editing',
    touch: true,
    async run(page) {
      await textbox(page).tap()
      const clear = page.getByRole('button', { name: 'Clear', exact: true })
      await clear.tap()
      return {
        value: await textbox(page).inputValue(),
        focused: (await selection(page)).focused,
        showClear: await clear.isVisible(),
        events: await page.evaluate(() => window.events),
      }
    },
  },
  { fixture: 'rename', name: 'Input • auto-select when renaming', run: replaceSelection },
  {
    fixture: 'notes',
    name: 'Textarea • grow to limit, scroll and reset',
    async run(page) {
      const notes = textbox(page)
      const height = () => notes.evaluate((el) => el.offsetHeight)
      const start = await height()
      await notes.fill('One\nTwo\nThree\nFour')
      const full = await height()
      await notes.fill('Long line\n'.repeat(12))
      const capped = (await height()) === full
      const scroll = await notes.evaluate((el) => el.scrollHeight > el.clientHeight)
      await page.getByRole('button', { name: 'Reset notes' }).click()
      return { grew: full > start, capped, scroll, restored: (await height()) === start }
    },
  },
  {
    fixture: 'notes',
    name: 'Textarea • touch edit, insert line break and remove it',
    touch: true,
    dark: true,
    async run(page) {
      const field = textbox(page)
      await field.tap()
      await page.keyboard.insertText('首行')
      await page.keyboard.press('Enter')
      await page.keyboard.insertText('2')
      const lines = await field.inputValue()
      await page.keyboard.press('Backspace')
      await page.keyboard.press('Backspace')
      return { lines, value: await field.inputValue(), caret: await selection(page) }
    },
  },
  {
    fixture: 'editNotes',
    name: 'Textarea • auto-select multiline text for replacement',
    run: replaceSelection,
  },
  {
    fixture: 'prose',
    name: 'TextLink • keyboard follows local anchor in the same tab',
    dark: true,
    async run(page) {
      const link = page.getByRole('link', { name: 'Read more' })
      await link.focus()
      await page.keyboard.press('Enter')
      await page.waitForURL('**#details')
      return { hash: new URL(page.url()).hash, pages: page.context().pages().length }
    },
  },
  {
    fixture: 'reference',
    name: 'TextLink • absolute HTTPS navigation and opener isolation',
    async run(page) {
      const url = 'https://example.invalid/reference'
      const context = page.context()
      await context.route(url, (route) =>
        route.fulfill({ contentType: 'text/html', body: '<title>Reference</title>' }),
      )
      const link = page.getByRole('link', { name: 'Reference' })
      const target = await link.getAttribute('target')
      const opened = target === '_blank' ? page.waitForEvent('popup') : Promise.resolve(page)
      await link.click()
      const reference = await opened
      await reference.waitForURL(url)
      const isolated = await reference.evaluate(() => window.opener === null)
      if (reference !== page) await reference.close()
      return { newTab: reference !== page, isolated }
    },
  },
]
