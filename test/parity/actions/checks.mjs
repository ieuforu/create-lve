const button = (p, name) => p.locator('#stage').getByRole('button', { name, exact: true })
const link = (p, name) => p.locator('#stage').getByRole('link', { name, exact: true })
const events = (p) => p.evaluate(() => window.events)
const focused = (el) => el.evaluate((node) => node.matches(':focus'))
// macOS Safari's Option+Tab also visits links and native buttons.
const tabKey = (p) =>
  process.platform === 'darwin' && p.context().browser().browserType().name() === 'webkit'
    ? 'Alt+Tab'
    : 'Tab'
async function pressAtCenter(p, locator) {
  const { x, y, width, height } = await locator.boundingBox()
  await p.mouse.click(x + width / 2, y + height / 2)
}
async function clipboard(p) {
  await p.evaluate(() => {
    window.writes = []
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.writes.push(text)
        },
      },
    })
  })
  return p.locator('#stage button')
}

export const cases = [
  {
    fixture: 'buttons',
    name: 'Button • tap a regular action inside a form',
    touch: true,
    async run(p) {
      await button(p, 'Preview').tap()
      return events(p)
    },
  },
  {
    fixture: 'buttons',
    name: 'Button • skip a disabled action and activate the next with Space',
    async run(p) {
      await pressAtCenter(p, button(p, 'Locked'))
      await p.locator('#before').press(tabKey(p))
      const reached = await focused(button(p, 'Preview'))
      await p.keyboard.press('Space')
      return { reached, events: await events(p) }
    },
  },
  {
    fixture: 'buttons',
    name: 'Button • submit with Enter',
    async run(p) {
      await button(p, 'Send').press('Enter')
      return events(p)
    },
  },
  {
    fixture: 'buttons',
    name: 'Button • pending action keeps its width and blocks a second click',
    async run(p) {
      const action = button(p, 'Save changes')
      const width = await action.evaluate((el) => el.offsetWidth)
      await action.press('Enter')
      await pressAtCenter(p, action)
      return {
        stable: (await action.evaluate((el) => el.offsetWidth)) === width,
        disabled: await action.isDisabled(),
        events: await events(p),
      }
    },
  },
  {
    fixture: 'buttons',
    name: 'Button • keyboard focus after loading starts',
    async run(p) {
      const action = button(p, 'Save changes')
      await action.press('Enter')
      await p.evaluate(
        () =>
          new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      )
      return { focused: await focused(action), events: await events(p) }
    },
  },
  {
    fixture: 'links',
    name: 'ButtonLink • follow an internal link with Enter',
    async run(p) {
      await link(p, 'Report').press('Enter')
      return { hash: new URL(p.url()).hash, events: await events(p) }
    },
  },
  {
    fixture: 'links',
    name: 'ButtonLink • skip a disabled link after clicking it',
    async run(p) {
      await pressAtCenter(p, link(p, 'Draft'))
      await p.locator('#before').press(tabKey(p))
      return {
        reached: await focused(link(p, 'Report')),
        hash: new URL(p.url()).hash,
        events: await events(p),
      }
    },
  },
  {
    fixture: 'links',
    name: 'ButtonLink • absolute HTTPS destination and opener policy',
    async run(p) {
      return link(p, 'Docs').evaluate((el) => ({
        target: el.target,
        noopener: el.relList.contains('noopener'),
        noreferrer: el.relList.contains('noreferrer'),
      }))
    },
  },
  {
    fixture: 'code',
    name: 'CodeBlock • copy the original whitespace and literal markup',
    async run(p) {
      const action = await clipboard(p)
      await action.press('Enter')
      await p.waitForFunction(() => window.writes.length > 0)
      return p.evaluate(() => ({
        writes: window.writes,
        markup: !!document.querySelector('#stage code em'),
      }))
    },
  },
  {
    fixture: 'code',
    name: 'CodeBlock • repeated click during success feedback',
    async run(p) {
      const action = await clipboard(p)
      await action.click()
      await p.waitForFunction(() => window.writes.length > 0)
      await action.click()
      return p.evaluate(() => window.writes.length)
    },
  },
  {
    fixture: 'code',
    name: 'CodeBlock • scroll a long line without widening the page',
    touch: true,
    dark: true,
    async run(p) {
      return p.locator('#stage pre').evaluate((el) => {
        el.scrollLeft = 100
        return { scrolled: el.scrollLeft > 0, fits: document.body.scrollWidth <= innerWidth }
      })
    },
  },
  {
    fixture: 'notice',
    name: 'Alert • move actions below the message in a narrow container and retry',
    async run(p) {
      const retry = button(p, 'Retry')
      const title = p.getByText('Save failed', { exact: true })
      const below = async () => {
        await p.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => requestAnimationFrame(() => done())),
              ),
            ),
        )
        const rect = await title.boundingBox()
        return (await retry.boundingBox()).y >= rect.y + rect.height
      }
      const wide = await below()
      await p.locator('#stage').evaluate((el) => {
        el.style.width = '180px'
      })
      const narrow = await below()
      await retry.click()
      return { wide, narrow, events: await events(p) }
    },
  },
  {
    fixture: 'notice',
    name: 'Alert • announce a danger notice by default',
    async run(p) {
      await p.getByText('Save failed', { exact: true }).waitFor()
      return p.getByRole('alert').isVisible()
    },
  },
  {
    fixture: 'picture',
    name: 'Avatar • show initials after a photo fails and replace on recovery',
    async run(p) {
      const user = p.locator('#user')
      await p.waitForFunction(
        () =>
          document.querySelector('#user')?.textContent &&
          [...document.querySelectorAll('#user img')].every((img) => img.complete),
      )
      const fallback = await user.textContent()
      await button(p, 'Load photo').click()
      await p.waitForFunction(
        () =>
          document.querySelector('#user img')?.naturalWidth &&
          !document.querySelector('#user').textContent,
      )
      return { fallback, loaded: await user.locator('img').isVisible() }
    },
  },
]
