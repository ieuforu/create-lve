const field = (page) => page.locator('#stage input')

// Both components title the tag text. The SDK focuses the chip, Mint its remove button.
async function read(page) {
  return page.evaluate(() => {
    const input = document.querySelector('#stage input')
    const tags = [...document.querySelectorAll('#stage [title]')]
    const focused = tags.find((tag) => tag.parentElement.contains(document.activeElement))
    return {
      drafts: input.value,
      tags: tags.map((tag) => tag.title),
      focus:
        focused?.title ??
        (document.activeElement === input ? 'editor' : document.activeElement.id || 'outside'),
      changes: window.events,
    }
  })
}

export const cases = [
  {
    fixture: 'tags',
    name: 'TagInput • add with comma and Enter',
    async run(page) {
      const input = field(page)
      await input.fill(' Green ')
      await input.press(',')
      await input.fill('橙色')
      await input.press('Enter')
      return read(page)
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • type a multiword draft',
    async run(page) {
      const input = field(page)
      await input.fill('Light')
      await input.press('Space')
      await input.pressSequentially('green')
      return read(page)
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • submit a draft with Tab',
    async run(page) {
      const input = field(page)
      await input.fill('Green')
      await input.press('Tab')
      return read(page)
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • reject a duplicate with feedback',
    async run(page) {
      const input = field(page)
      await input.fill('Red')
      await input.press('Enter')
      const feedback = await page
        .locator('#stage [title=Red]')
        .evaluate((tag) =>
          tag.parentElement
            .getAnimations()
            .some(
              (animation) =>
                animation instanceof CSSAnimation ||
                animation.effect.getKeyframes().some((frame) => frame.transform),
            ),
        )
      return { ...(await read(page)), feedback }
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • paste two comma-separated tags',
    async run(page) {
      const input = field(page)
      await input.click()
      await input.evaluate((node) => {
        const clipboardData = new DataTransfer()
        clipboardData.setData('text/plain', 'Green,Purple')
        node.dispatchEvent(
          new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }),
        )
      })
      return read(page)
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • confirm an IME candidate',
    async run(page) {
      const input = field(page)
      await input.click()
      await input.dispatchEvent('compositionstart')
      await page.keyboard.insertText('蓝色')
      await input.dispatchEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 229,
        isComposing: true,
      })
      await input.dispatchEvent('compositionend', { data: '蓝色' })
      return read(page)
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • Backspace first selects then removes',
    async run(page) {
      await field(page).press('Backspace')
      const first = await read(page)
      await page.keyboard.press('Backspace')
      return { first, second: await read(page) }
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • move between chips using arrow keys',
    async run(page) {
      await field(page).click()
      const sequence = []
      for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) {
        await page.keyboard.press(key)
        sequence.push((await read(page)).focus)
      }
      return sequence
    },
  },
  {
    fixture: 'tags',
    name: 'TagInput • touch a tag then remove it',
    touch: true,
    dark: true,
    async run(page) {
      await page.locator('#stage [title=Red]').tap()
      const first = await read(page)
      await page.locator('#stage').getByRole('button').first().tap()
      return { first, second: await read(page) }
    },
  },
]
