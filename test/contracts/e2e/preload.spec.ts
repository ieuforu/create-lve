import { expect, test } from '@playwright/test'

for (const extension of ['js', 'css']) {
  test(`a missing route ${extension} chunk waits for a manual reload and preserves the URL`, async ({
    page,
  }) => {
    let documents = 0
    page.on('request', (request) => {
      if (request.resourceType() === 'document') documents++
    })

    // Both modulepreload and the import can request the missing chunk.
    const chunk = `**/assets/routes-*.${extension}`
    await page.route(chunk, (route) => route.fulfill({ status: 404 }))
    await page.goto('/?view=recent#latest')
    await expect(page.getByRole('heading', { name: 'This page couldn’t load.' })).toBeVisible()
    await expect(page.locator('#boot-status')).toBeHidden()
    const reload = page.getByRole('button', { name: 'Reload page' })
    await expect(reload).toBeVisible()
    expect(documents).toBe(1)

    await page.unroute(chunk)
    await reload.click()
    await expect(page.getByRole('heading', { name: 'React + Vite' })).toBeVisible()
    await expect(page).toHaveURL('/?view=recent#latest')
    expect(documents).toBe(2)
  })
}
