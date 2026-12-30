import { createRequire } from 'node:module'
import {
  copyFile,
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const here = import.meta.dirname
const template = resolve(here, '../../template-react')
const fromTemplate = createRequire(join(template, 'package.json'))
const load = (spec) => import(pathToFileURL(fromTemplate.resolve(spec)))
const { build, preview } = await load('vite')
const { default: react } = await load('@vitejs/plugin-react')
const { default: tailwind } = await load('@tailwindcss/vite')
const { chromium, webkit } = fromTemplate('@playwright/test')
const arg = (name) =>
  process.argv
    .slice(2)
    .find((x) => x.startsWith('--' + name + '='))
    ?.slice(name.length + 3)
const suites = ['fields', 'choices', 'overlays', 'dates', 'actions', 'select', 'tags']
const selected = process.argv.slice(2).filter((x) => !x.startsWith('--'))
const screens = arg('screens')
if (screens && selected.length) throw new Error('Screenshots use a fixed set of groups')
const groups = screens
  ? ['visual', 'dates', 'choices', 'select']
  : selected.length
    ? selected
    : suites
const engines = arg('engine') ? [arg('engine')] : ['chromium', 'webkit']
const includeSolid = process.argv.includes('--solid')
const emspace = resolve(process.env.PARITY_EMSPACE || join(here, '../../../emspace'))
const sides = includeSolid ? ['official', 'mint', 'solid'] : ['official', 'mint']
const reference = resolve(process.env.PARITY_REFERENCE || join(here, 'node_modules'))
const source = resolve(process.env.PARITY_SOURCE || join(template, 'src'))
if (!engines.every((name) => ['chromium', 'webkit'].includes(name))) {
  throw new Error('Expected --engine=chromium or --engine=webkit')
}
const version = JSON.parse(
  await readFile(join(reference, '@openai/apps-sdk-ui/package.json'), 'utf8').catch((cause) => {
    throw new Error('Install the reference following test/parity/README.md', { cause })
  }),
).version
if (version !== '0.2.2') throw new Error('Expected @openai/apps-sdk-ui 0.2.2')
const checks = []
for (const group of screens ? [] : groups) {
  if (!suites.includes(group)) throw new Error('Invalid group ' + group)
  const { cases } = await import('./' + group + '/checks.mjs')
  for (const item of cases) {
    if (
      !item.name ||
      !item.fixture ||
      !item.run ||
      checks.some((x) => x.group === group && x.name === item.name)
    )
      throw new Error('Invalid or duplicate case ' + item.name)
    checks.push({ ...item, group })
  }
}
const temp = await mkdtemp(join(tmpdir(), 'mint-parity-'))
const servers = {}
async function serve(side) {
  const isSolid = side === 'solid'
  const root = join(temp, side)
  await mkdir(root)
  await symlink(
    side === 'official' ? reference : join(isSolid ? emspace : template, 'node_modules'),
    join(root, 'node_modules'),
    'dir',
  )
  if (side === 'mint') await symlink(source, join(root, 'ui-src'), 'dir')
  for (const group of groups) {
    await mkdir(join(root, group))
    for (const file of await readdir(join(here, group))) {
      if (file.endsWith('.jsx') || file.endsWith('.js'))
        await copyFile(join(here, group, file), join(root, group, file))
    }
  }
  const css = isSolid
    ? '@import "emspace/styles.css";'
    : side === 'official'
      ? '@import "tailwindcss" source(none);\n@import "@openai/apps-sdk-ui/css";\n@source "./node_modules/@openai/apps-sdk-ui";'
      : '@import "./ui-src/styles.css";\n@source "./ui-src/components/ui";'
  await writeFile(
    join(root, 'main.css'),
    css + '\nbody{margin:0;padding:20px}#stage{margin:32px auto;width:min(100%,360px)}',
  )
  await writeFile(
    join(root, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><button id="before">Before</button><main id="stage"></main><button id="after">After</button><script type="module" src="./main.jsx"></script></body></html>`,
  )
  await writeFile(
    join(root, 'main.jsx'),
    `import './main.css'
 ${isSolid ? "import {render} from '@solidjs/web'" : "import {createRoot} from 'react-dom/client'"}
 ${groups.map((g, i) => 'import {fixtures as f' + i + "} from './" + g + '/' + side + ".jsx'").join('\n')}
 const fixtures={${groups.map((g, i) => g + ':f' + i).join(',')}}
 const params=new URLSearchParams(location.search)
 const mode=params.get('theme')
 document.documentElement.dataset.theme=mode
 document.documentElement.classList.add(mode)
 const Fixture=fixtures[params.get('group')][params.get('fixture')]
 window.events=[]
 const record=v=>window.events.push(v)
 const stage=document.getElementById('stage')
 ${isSolid ? 'render(()=><Fixture record={record}/>,stage)' : 'createRoot(stage).render(<Fixture record={record}/>)'}`,
  )
  const client = join(emspace, 'packages/ui/dist/client')
  const solidPlugin =
    isSolid &&
    (
      await import(
        pathToFileURL(createRequire(join(emspace, 'package.json')).resolve('@solidjs/vite-plugin'))
      )
    ).default
  const config = {
    root,
    configFile: false,
    logLevel: 'error',
    resolve: isSolid
      ? {
          alias: [
            { find: /^emspace$/, replacement: join(client, 'entry.js') },
            { find: 'emspace/styles.css', replacement: join(client, 'styles.css') },
          ],
          dedupe: ['solid-js', '@solidjs/web'],
        }
      : { alias: { '#': source }, dedupe: ['react', 'react-dom'] },
  }
  // Match template-react/vite.config.ts so Vite preserves nested light-dark() colors.
  await build({
    ...config,
    plugins: isSolid ? [solidPlugin()] : [react(), tailwind()],
    build: {
      target: ['chrome123', 'edge123', 'firefox124', 'safari17.5', 'ios17.5'],
      reportCompressedSize: false,
    },
  })
  const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0, open: false } })
  servers[side] = server
}
async function runOne(browser, side, check) {
  const page = await browser.newPage({
    viewport: check.touch ? { width: 390, height: 844 } : { width: 900, height: 740 },
    hasTouch: !!check.touch,
    timezoneId: 'UTC',
    locale: 'en-US',
    colorScheme: check.dark ? 'dark' : 'light',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(2300)
  try {
    const url = new URL(servers[side].resolvedUrls.local[0])
    url.search = new URLSearchParams({
      group: check.group,
      fixture: check.fixture,
      theme: check.dark ? 'dark' : 'light',
    })
    await page.goto(url.href, { timeout: 10000 })
    await page.locator('#stage > *').first().waitFor({ state: 'attached' })
    const data = await check.run(page, side)
    if (data === undefined) throw new Error('No observable result')
    if (errors.length) throw new Error(errors.join('; '))
    return { value: JSON.parse(JSON.stringify(data)) }
  } catch (e) {
    return { error: [...errors, e.message].join(' ').slice(0, 600) }
  } finally {
    await page.close()
  }
}
const results = []
try {
  for (const side of sides) await serve(side)
  for (const engine of engines) {
    const browser = await { chromium, webkit }[engine].launch()
    try {
      if (screens) {
        const { screenshots } = await import('./visual/screens.mjs')
        await screenshots(browser, servers, screens)
      }
      for (const check of checks) {
        const { group, name, touch, dark } = check
        const [official, mint, solid] = await Promise.all(
          sides.map((side) => runOne(browser, side, check)),
        )
        const pass = !official.error && !mint.error && isDeepStrictEqual(official.value, mint.value)
        const solidPass = !solid
          ? undefined
          : !official.error && !solid.error && isDeepStrictEqual(official.value, solid.value)
        results.push({ engine, group, name, touch, dark, official, mint, pass, solid, solidPass })
        if (solid)
          console.log(
            engine,
            group,
            solidPass ? 'SOLID-PASS' : 'SOLID-DIFF',
            name,
            ...(solidPass ? [] : [JSON.stringify({ official, solid })]),
          )
        console.log(
          engine,
          group,
          pass ? 'PASS' : 'DIFF',
          name,
          ...(pass ? [] : [JSON.stringify({ official, mint })]),
        )
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  await Promise.all(Object.values(servers).map((s) => s.close()))
  await rm(temp, { recursive: true, force: true })
}
if (!screens) {
  const targets = includeSolid
    ? [
        ['Mint', 'pass'],
        ['Emspace', 'solidPass'],
      ]
    : [['Mint', 'pass']]
  const matchCount = (rows, key) => rows.filter((row) => row[key]).length
  for (const [label, key] of targets) {
    for (const engine of engines) {
      const rows = results.filter((row) => row.engine === engine)
      const count = matchCount(rows, key)
      console.log(
        engine,
        label,
        count + '/' + rows.length,
        ((100 * count) / rows.length).toFixed(1) + '%',
      )
      if (rows.length === 0 || count < rows.length * 0.9) process.exitCode = 1
    }
    console.log(label, matchCount(results, key) + '/' + results.length, 'matched')
  }
  if (arg('out')) await writeFile(arg('out'), JSON.stringify({ version, results }, null, 2) + '\n')
  if (results.some((row) => sides.some((side) => row[side].error))) process.exitCode = 1
}
