import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const titles = { official: 'OpenAI Apps SDK UI', mint: 'Mint · React', solid: 'Emspace · Solid' }
const layout = `
  /* Host the controls on each library's own card surface. */
  body {margin:0; padding:20px; min-width:0; -webkit-font-smoothing:antialiased;
    font-family:var(--ui-font,var(--font-sans,system-ui));
    color:var(--ui-text,var(--foreground,var(--color-text)));
    background:var(--ui-raised,var(--card,var(--color-surface)))}
  #before,#after {display:none}
  #stage {margin:0; width:100%; display:grid; gap:18px; font-size:14px; line-height:20px}
  .team-row,.job{display:flex;align-items:center;gap:12px}
  .team-row{justify-content:space-between}
  .team-row strong{font:600 16px/24px system-ui;letter-spacing:-0.02em}
  .team-row+.job{border-top:1px solid light-dark(#0002,#fff2);padding-top:16px}
  .job>span:nth-child(3){margin-inline-start:auto;font-variant-numeric:tabular-nums}
  #icons,#statuses,#settings {display:flex; gap:8px; align-items:center; flex-wrap:wrap}
  #icons,#settings {justify-content:space-between}
  #project,#stage>form {display:grid;gap:6px}
`
const samples = [
  ['light', 'visual', 'settings'],
  ['dark', 'visual', 'settings'],
  ['select', 'select', 'select', 'option'],
  ['calendar', 'dates', 'due', 'dialog'],
  ['range', 'dates', 'period', 'dialog'],
]

export async function screenshots(browser, servers, dir) {
  await mkdir(dir, { recursive: true })
  const scenes = [...samples, ['range-wide', 'dates', 'period', 'dialog', 900]]
  if (!servers.solid)
    scenes.push(['activity', 'visual', 'activity'], ['activity-dark', 'visual', 'activity'])
  for (const [name, group, fixture, role, width = 390] of scenes) {
    const options = {
      viewport: { width, height: 844 },
      deviceScaleFactor: 2,
      locale: 'en-US',
      timezoneId: 'UTC',
    }

    const theme = name.endsWith('dark') ? 'dark' : 'light'
    const images = await Promise.all(
      Object.entries(servers).map(async ([side, server]) => {
        const page = await browser.newPage({
          ...options,
          hasTouch: width === 390,
          isMobile: width === 390,
          colorScheme: theme,
        })
        page.setDefaultTimeout(4500)
        const errors = []
        page.on('pageerror', (error) => errors.push(error))
        try {
          const url = new URL(server.resolvedUrls.local[0])
          url.search = new URLSearchParams({ group, fixture, theme })
          await page.goto(url.href)
          await page.addStyleTag({ content: layout })
          await page.locator('#stage > *').first().waitFor()
          if (role) {
            const trigger = page.locator('#stage [aria-expanded]').first()
            if (width === 390) await trigger.tap()
            else await trigger.click()
            await page.getByRole(role).first().waitFor()
          }
          await page.evaluate(async () => {
            await document.fonts.ready
            // Sample looping indicators at the same instant. Cancelling an animation
            // instead would expose the fallback style, which never appears in motion.
            for (const animation of document.getAnimations()) {
              if (animation.effect?.getTiming().iterations === Infinity) {
                animation.pause()
                animation.currentTime = 450
              }
            }
            await Promise.all(
              document
                .getAnimations()
                .filter((a) => a.effect?.getTiming().iterations !== Infinity)
                .map((a) => a.finished.catch(() => {})),
            )
          })
          const height = await page.evaluate(
            () =>
              Math.ceil(
                Math.max(
                  ...Array.from(
                    document.querySelectorAll('#stage,[role=dialog],[role=listbox],[role=option]'),
                    (el) => el.getBoundingClientRect().bottom,
                  ),
                ),
              ) + 24,
          )
          if (height > options.viewport.height) throw new Error('Screenshot would clip ' + name)
          const png = await page.screenshot({
            clip: { x: 0, y: 0, width, height },
          })
          if (errors.length) throw errors[0]
          const label =
            side === 'solid' && group === 'select' ? 'Emspace · Solid / Combobox' : titles[side]
          return (
            '<header>' +
            label +
            '</header><img src="data:image/png;base64,' +
            png.toString('base64') +
            '">'
          )
        } finally {
          await page.close()
        }
      }),
    )
    const sheet = await browser.newPage({
      ...options,
      colorScheme: theme,
      viewport: { width, height: 300 },
    })
    try {
      await sheet.setContent(
        `<style>body{margin:0;color-scheme:${theme};background:light-dark(#f2f3f4,#141414);color:light-dark(#141414,#f5f5f5)}header{padding:12px 20px;font:600 14px/20px system-ui;letter-spacing:-.25px}img{display:block;width:100%}</style>` +
          images.join(''),
      )
      await sheet.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())))
      await sheet.screenshot({
        path: join(dir, browser.browserType().name() + '-' + name + '.png'),
        fullPage: true,
      })
    } finally {
      await sheet.close()
    }
  }
}
