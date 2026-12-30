// OpenAI's trigger is a button and Mint's is a combobox. Compare the
// user's selection and focus, regardless of which node owns the list.
const trigger = (page) => page.locator('#stage [aria-expanded]').first()
const option = (page, name) => page.getByRole('option', { name, exact: true })

async function open(page, action = 'click') {
  const control = trigger(page)
  if (action === 'click') await control.click()
  else if (action === 'tap') await control.tap()
  else await control.press(action)
  await option(page, 'Main').waitFor()
  await page.waitForFunction(() => {
    const focus = document.activeElement
    // Emspace keeps the input focused and points to the active option in the popup.
    if (focus?.matches('#stage input[role=combobox][aria-expanded=true]')) {
      return document.getElementById(focus.getAttribute('aria-activedescendant'))?.role === 'option'
    }
    return focus !== document.body && !document.querySelector('#stage').contains(focus)
  })
}

async function result(page, focus = false) {
  // A failed commit can leave the list open. Capture that state as a difference.
  await page
    .getByRole('option')
    .first()
    .waitFor({ state: 'hidden' })
    .catch((error) => {
      if (error.name !== 'TimeoutError') throw error
    })
  return trigger(page).evaluate(
    (control, focus) => ({
      selected: new FormData(control.closest('form')).get('branch'),
      events: window.events,
      open: control.getAttribute('aria-expanded') === 'true',
      ...(focus && { restored: document.activeElement === control }),
    }),
    focus,
  )
}

export const cases = [
  {
    fixture: 'select',
    name: 'Select • pointer selection updates the form once',
    async run(page) {
      await open(page)
      await option(page, 'Staging').click()
      return result(page)
    },
  },
  {
    fixture: 'select',
    name: 'Select • tap a choice on a narrow touch screen',
    touch: true,
    async run(page) {
      await open(page, 'tap')
      await option(page, 'Release').tap()
      return result(page)
    },
  },
  {
    fixture: 'select',
    name: 'Select • skip a disabled choice and commit by keyboard',
    async run(page) {
      await open(page, 'Space')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      return result(page, true)
    },
  },
  {
    fixture: 'select',
    name: 'Select • escape cancels keyboard navigation and restores focus',
    dark: true,
    async run(page) {
      await open(page, 'ArrowDown')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Escape')
      return result(page, true)
    },
  },
  {
    fixture: 'select',
    name: 'Select • type a prefix with the popup closed',
    async run(page) {
      await trigger(page).press('s')
      return result(page)
    },
  },
  {
    fixture: 'select',
    name: 'SelectControl • Enter on the closed trigger',
    async run(page) {
      // Record an implicit submit without navigating the fixture away.
      const form = page.locator('#stage form')
      await form.evaluate((el) => {
        el.addEventListener('submit', (event) => {
          event.preventDefault()
          el.dataset.submitted = 'true'
        })
      })
      await trigger(page).press('Enter')
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      return {
        expanded: (await trigger(page).getAttribute('aria-expanded')) === 'true',
        visible: await option(page, 'Main').isVisible(),
        submitted: (await form.getAttribute('data-submitted')) === 'true',
      }
    },
  },
  {
    fixture: 'select',
    name: 'SelectControl • clear without opening and show the placeholder',
    async run(page, side) {
      await page.getByRole('button', { name: /^Clear/ }).click()
      const placeholder =
        side === 'solid'
          ? await trigger(page).evaluate((el) =>
              el.matches(':placeholder-shown') ? el.placeholder : el.value,
            )
          : await trigger(page).innerText()
      return { placeholder, ...(await result(page, true)) }
    },
  },
  {
    fixture: 'select',
    name: 'Select • disabled option ignores a pointer press',
    async run(page) {
      await open(page)
      const disabled = option(page, 'Beta')
      await disabled.scrollIntoViewIfNeeded()
      const rect = await disabled.boundingBox()
      await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2)
      return {
        open: (await trigger(page).getAttribute('aria-expanded')) === 'true',
        events: await page.evaluate(() => window.events),
      }
    },
  },
  {
    fixture: 'select',
    name: 'Select • clicking outside closes without committing',
    async run(page) {
      await open(page)
      const rect = await page.locator('#before').boundingBox()
      await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2)
      return result(page)
    },
  },
  {
    fixture: 'selectLong',
    name: 'Select • filter 16 choices and commit the match',
    async run(page) {
      await open(page)
      const search = page.locator('input[role=combobox], input[role=searchbox]')
      if (!(await search.isVisible())) return { search: false }
      await search.fill('Feature 11')
      await page.waitForFunction(() => document.querySelectorAll('[role=option]').length === 1)
      await page.keyboard.press('Enter')
      return { search: true, ...(await result(page, true)) }
    },
  },
]
