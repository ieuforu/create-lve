import { expect, test } from '@playwright/test'

test('three concurrent replies survive history navigation and rapid room switches', async ({
  page,
}) => {
  // Hold all replies until the first two rooms have been left with requests in flight.
  const requests: string[] = []
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/stream**', async (route) => {
    const room = new URL(route.request().url()).searchParams.get('room') ?? ''
    requests.push(room)
    await gate
    await route.fulfill({
      contentType: 'application/x-ndjson',
      body: `${JSON.stringify({ seq: 1, text: `回复 ${room}` })}\n{"done":true}\n`,
    })
  })

  const output = page.getByTestId('output')
  const rooms = ['a', 'b', 'c']
  await page.goto('/stress?room=a')
  try {
    for (const room of rooms) {
      if (room !== 'a') await page.getByTestId(`room-${room}`).click()
      await expect(page.locator(`article[data-mid="${room}-0"]`)).toBeAttached()
      await expect(output).toHaveAttribute('data-status', 'idle')
      await page.getByTestId('start').click()
      await expect(output).toHaveAttribute('data-status', 'running')
      await expect.poll(() => requests).toContain(room)
    }
    for (const [action, id] of [
      ['goBack', 'b'],
      ['goBack', 'a'],
      ['goForward', 'b'],
      ['goForward', 'c'],
    ] as const) {
      await page[action]()
      await expect(page.locator('article[data-mid="' + id + '-999"]')).toBeAttached()
      await expect(output).toHaveAttribute('data-status', 'running')
    }
  } finally {
    release()
  }

  async function checkReply(room: string) {
    await expect(page).toHaveURL((url) => url.searchParams.get('room') === room)
    await expect(output).toHaveAttribute('data-status', 'done')
    await expect(output).toHaveText(`回复 ${room}`)
  }

  await checkReply('c')
  await page.goBack()
  await checkReply('b')
  await page.goBack()
  await checkReply('a')
  await page.goForward()
  await checkReply('b')
  for (const room of ['c', 'a', 'c']) await page.getByTestId(`room-${room}`).click()
  await checkReply('c')
  expect(requests).toEqual(rooms)
})
