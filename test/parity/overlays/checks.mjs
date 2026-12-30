const button = (p, name) => p.getByRole('button', { name, exact: true })
const item = (p, name) => p.getByRole('menuitem', { name, exact: true })
const menu = (p) => p.getByRole('menu').first()
const events = (p) => p.evaluate(() => window.events)
async function focused(locator) {
  // Radix returns focus in a separate task after unmounting the old focus scope.
  await locator.page().waitForFunction(() => document.activeElement !== document.body)
  return locator.evaluate((el) => el === document.activeElement)
}
const activeItem = (p) => p.locator('[role=menuitem]:focus').innerText()
const hidden = (locator) => locator.waitFor({ state: 'hidden' })

async function openMenu(p) {
  await button(p, 'Actions').press('ArrowDown')
  await menu(p).waitFor()
  await p.locator('[role=menuitem]:focus').waitFor()
}

async function openPopover(p) {
  await button(p, 'Details').press('Enter')
  await p.getByRole('dialog').waitFor()
  await p.waitForFunction(() => document.activeElement?.closest('[role=dialog]'))
}

export const cases = [
  {
    fixture: 'actions',
    name: 'Menu • touch selection fires once and closes',
    touch: true,
    async run(p) {
      await button(p, 'Actions').tap()
      await item(p, 'Archive').tap()
      await hidden(menu(p))
      return events(p)
    },
  },
  {
    fixture: 'actions',
    name: 'Menu • ArrowDown opens on the first action, Escape restores focus',
    async run(p) {
      await openMenu(p)
      const initial = await activeItem(p)
      await p.keyboard.press('Escape')
      await hidden(menu(p))
      return { initial, returned: await focused(button(p, 'Actions')) }
    },
  },
  {
    fixture: 'actions',
    name: 'Menu • navigate across a disabled action',
    async run(p) {
      await openMenu(p)
      await p.keyboard.press('ArrowDown')
      await p.waitForFunction(() => document.activeElement.textContent !== 'Edit')
      return activeItem(p)
    },
  },
  {
    fixture: 'actions',
    name: 'Menu • jump to an action by typing, then activate it',
    async run(p) {
      await openMenu(p)
      await p.keyboard.press('a')
      await p.waitForFunction(() => document.activeElement.textContent !== 'Edit')
      await p.keyboard.press('Enter')
      await hidden(menu(p))
      return events(p)
    },
  },
  {
    fixture: 'actions',
    name: 'Menu • ArrowRight enters a submenu and ArrowLeft returns',
    async run(p) {
      await openMenu(p)
      await p.keyboard.press('End')
      await p.waitForFunction(() => document.activeElement.textContent.includes('Move'))
      await p.keyboard.press('ArrowRight')
      await item(p, 'Inbox').waitFor()
      await p.waitForFunction(() => document.activeElement.textContent === 'Inbox')
      await p.keyboard.press('ArrowLeft')
      await hidden(item(p, 'Inbox'))
      return { parent: await menu(p).isVisible(), returned: await focused(item(p, 'Move')) }
    },
  },
  {
    fixture: 'actions',
    name: 'Menu • pointer crosses into a submenu and selects its last action',
    dark: true,
    async run(p) {
      await button(p, 'Actions').click()
      await item(p, 'Move').hover()
      await item(p, 'Later').click()
      await hidden(menu(p))
      return events(p)
    },
  },
  {
    fixture: 'actions',
    name: 'Menu • first outside click dismisses and activates its target',
    async run(p) {
      const target = await button(p, 'Outside').boundingBox()
      await button(p, 'Actions').click()
      await menu(p).waitFor()
      // A modal backdrop can cover Outside, so hit the same coordinates on both sides.
      await p.mouse.click(target.x + target.width / 2, target.y + target.height / 2)
      await hidden(menu(p))
      return events(p)
    },
  },
  {
    fixture: 'details',
    name: 'Popover • initial keyboard focus',
    async run(p) {
      await openPopover(p)
      return p.evaluate(() =>
        document.activeElement.getAttribute('role') === 'dialog'
          ? 'panel'
          : document.activeElement.textContent,
      )
    },
  },
  {
    fixture: 'details',
    name: 'Popover • Escape returns to the opener after interacting inside',
    async run(p) {
      await openPopover(p)
      await button(p, 'Save').press('Enter')
      await p.keyboard.press('Escape')
      await hidden(p.getByRole('dialog'))
      return { saved: await events(p), returned: await focused(button(p, 'Details')) }
    },
  },
  {
    fixture: 'details',
    name: 'Popover • outside tap dismisses on a phone',
    touch: true,
    async run(p) {
      await button(p, 'Details').tap()
      const dialog = p.getByRole('dialog')
      await dialog.waitFor()
      const bounds = await dialog.boundingBox()
      const screen = p.viewportSize()
      await p.touchscreen.tap(2, bounds.y > screen.height / 2 ? 2 : screen.height - 2)
      await hidden(dialog)
      return {
        fits: bounds.x >= 0 && bounds.x + bounds.width <= screen.width,
        expanded: await button(p, 'Details').getAttribute('aria-expanded'),
      }
    },
  },
  {
    fixture: 'details',
    name: 'Popover • Escape dismisses an inner menu before the panel',
    async run(p) {
      await openPopover(p)
      await openMenu(p)
      await p.keyboard.press('Escape')
      await hidden(menu(p))
      const nested = await focused(button(p, 'Actions'))
      await p.keyboard.press('Escape')
      await hidden(p.getByRole('dialog'))
      return { nested, returned: await focused(button(p, 'Details')) }
    },
  },
  {
    fixture: 'hints',
    name: 'Tooltip • keyboard hint and Escape without losing focus',
    async run(p) {
      await p.locator('#before').focus()
      // macOS WebKit uses Option + Tab to include buttons in keyboard navigation.
      const macWebKit =
        process.platform === 'darwin' && p.context().browser().browserType().name() === 'webkit'
      await p.keyboard.press(macWebKit ? 'Alt+Tab' : 'Tab')
      const tip = p.getByRole('tooltip')
      await tip.waitFor()
      const text = await tip.textContent()
      await p.keyboard.press('Escape')
      await hidden(tip)
      return { text, returned: await focused(button(p, 'Save')) }
    },
  },
  {
    fixture: 'hints',
    name: 'Tooltip • moving between adjacent hints replaces the first',
    async run(p) {
      const tip = p.getByRole('tooltip')
      await button(p, 'Save').hover()
      await tip.filter({ hasText: 'Save document' }).waitFor()
      await button(p, 'Edit').hover()
      await tip.filter({ hasText: 'Edit document' }).waitFor()
      await hidden(tip.filter({ hasText: 'Save document' }))
      return tip.allTextContents()
    },
  },
  {
    fixture: 'hints',
    name: 'Tooltip • clicking a hovered trigger dismisses its hint',
    async run(p) {
      const save = button(p, 'Save')
      await save.hover()
      const tip = p.getByRole('tooltip')
      await tip.waitFor()
      await save.click()
      await hidden(tip)
      return { described: (await save.getAttribute('aria-describedby')) !== null }
    },
  },
]
