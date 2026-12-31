import { expect, test } from '@playwright/test'

const phone = { width: 360, height: 740 }
test.use({ viewport: phone, hasTouch: true, colorScheme: 'light' })

test('dark phone layout stays at the bottom during keyboard resize', async ({ page }) => {
  await page.goto('/stress?room=c')
  const draft = page.getByTestId('draft')
  const send = page.getByTestId('start')
  await expect(page.locator('[data-mid="c-999"]')).toBeAttached()
  const light = await page.evaluate<string>('getComputedStyle(document.body).backgroundColor')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('body')).not.toHaveCSS('background-color', light)

  async function checkLayout() {
    await expect(page.getByTestId('feed')).toBeInViewport({ ratio: 0.99 })
    await expect(draft).toBeInViewport({ ratio: 0.99 })
    await expect(send).toBeInViewport({ ratio: 0.99 })
    await expect(send).toBeEnabled()
    const width = await page.evaluate<number>('document.documentElement.scrollWidth')
    expect(width).toBeLessThanOrEqual(phone.width)
    await expect
      .poll(() =>
        page.evaluate<number>(`(() => {
          const feed = document.querySelector('[data-testid="feed"]')
          return Math.abs(feed.scrollHeight - feed.clientHeight - feed.scrollTop)
        })()`),
      )
      .toBeLessThanOrEqual(2)
  }

  await draft.tap()
  // Simulate the keyboard consuming viewport height, then dismiss it.
  await page.setViewportSize({ ...phone, height: 380 })
  await expect(draft).toBeFocused()
  const text = '屏幕变小后，仍能读到最新消息并继续编辑这段草稿。'
  await page.keyboard.insertText(text)
  await expect(draft).toHaveValue(text)
  await checkLayout()
  await page.setViewportSize(phone)
  await expect(draft).toHaveValue(text)
  await checkLayout()
})
