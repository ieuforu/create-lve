import { expect, test } from '@playwright/test'

test('草稿按会话保留，换行和输入法确认不发送，回车发送后可停止生成', async ({ page }) => {
  await page.goto('/stress?room=a')
  const draft = page.getByTestId('draft')
  const output = page.getByTestId('output')

  await draft.fill('分析首屏')
  await draft.press('Shift+Enter')
  await draft.dispatchEvent('compositionstart')
  await page.keyboard.insertText('耗时')
  await draft.dispatchEvent('keydown', {
    key: 'Enter',
    code: 'Enter',
    keyCode: 229,
    isComposing: true,
  })
  await draft.dispatchEvent('compositionend', { data: '耗时' })
  await expect(draft).toHaveValue('分析首屏\n耗时')
  await expect(output).toHaveAttribute('data-status', 'idle')

  await page.getByTestId('room-b').click()
  await expect(draft).toHaveValue('')
  await draft.fill('离线草稿')
  await page.getByTestId('room-a').click()
  await expect(draft).toHaveValue('分析首屏\n耗时')

  const stream = page.waitForResponse(/\/api\/stream\?room=a&after=0$/)
  await draft.press('Enter')
  expect((await stream).ok()).toBe(true)
  await expect(draft).toHaveValue('')
  await expect(output).toHaveAttribute('data-seq', /^[1-9]\d*$/)
  await draft.press('Enter')
  await expect(page.getByTestId('start')).toBeDisabled()
  await expect(page.getByText('分析首屏 耗时', { exact: true })).toBeAttached()
  await page.getByTestId('cancel').click()
  await expect(output).toHaveAttribute('data-status', 'cancelled')
  await page.getByTestId('room-b').click()
  await expect(draft).toHaveValue('离线草稿')
})
