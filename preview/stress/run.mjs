import { spawn } from 'node:child_process'
import { once } from 'node:events'
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from './server.mjs'

const [, , mode = 'test', ...args] = process.argv
if (
  !['serve', 'test', 'bench', 'soak', 'nav'].includes(mode) ||
  args.length > 1 ||
  (args.length &&
    (mode === 'serve' ||
      mode === 'nav' ||
      (mode === 'test' ? args[0] !== '--all' : !/^\d+$/.test(args[0]))))
) {
  throw new Error(
    'Usage: node preview/stress/run.mjs [serve | test [--all] | nav | bench [pairs] | soak [cycles]]',
  )
}

const here = import.meta.dirname
const repo = join(here, '../..')
const workspace = mkdtempSync(join(tmpdir(), 'create-lve-stress-'))
const app = join(workspace, 'react-app')
const env = { ...process.env, TMPDIR: workspace, TEMP: workspace, TMP: workspace }
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const stop = new AbortController()
let server
let child
function shutdown() {
  stop.abort()
  child?.kill('SIGTERM')
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)

async function run(cmd, argv, cwd = app, output = 2) {
  stop.signal.throwIfAborted()
  child = spawn(cmd, argv, { cwd, env, stdio: ['ignore', output, 2] })
  const [code, signal] = await once(child, 'close')
  child = undefined
  if (code !== 0) throw new Error(cmd + ' ' + argv.join(' ') + ' failed (' + (signal ?? code) + ')')
}

try {
  console.error('Workspace', workspace)
  await run(process.execPath, ['index.js', app, '--no-git', '--no-install'], repo)
  copyFileSync(join(repo, 'template-react/pnpm-lock.yaml'), join(app, 'pnpm-lock.yaml'))
  await run(pnpm, ['install', '--offline', '--frozen-lockfile'])
  for (const name of [
    'src/features/stress',
    'src/routes/stress.tsx',
    'e2e',
    'stress.config.ts',
    'bench.mjs',
    'nav.mjs',
    'soak.mjs',
  ]) {
    cpSync(join(here, name), join(app, name === 'e2e' ? 'e2e/stress' : name), {
      recursive: true,
      force: false,
      errorOnExist: true,
    })
  }
  // Only this route owns a message anchor. Browser back must not restore stale pixel offsets.
  const router = join(app, 'src/app/router.ts')
  const source = readFileSync(router, 'utf8')
  const option = 'scrollRestoration: true,'
  if (!source.includes(option)) throw new Error('Review the starter scroll restoration option')
  writeFileSync(
    router,
    source.replace(
      option,
      `scrollRestoration: ({ location }) => location.pathname !== '/stress',
  getScrollRestorationKey: (location) =>
    location.pathname === '/stress' ? '/stress' : (location.state.key ?? location.href),`,
    ),
  )
  await run(pnpm, ['build'])
  if (mode === 'test') {
    await run(pnpm, ['lint'])
    await run(pnpm, ['exec', 'vitest', 'run', 'src/features/stress'])
  }
  server = await serve(app)
  env.STRESS_ORIGIN = server.url
  if (mode === 'serve') {
    console.log(server.url + '/stress?room=a')
    if (!stop.signal.aborted) await once(stop.signal, 'abort')
  } else if (mode === 'test') {
    if (process.platform === 'darwin') {
      const home = join(workspace, 'firefox')
      mkdirSync(join(home, 'Downloads'), { recursive: true })
      mkdirSync(join(home, 'Library/Application Support'), { recursive: true })
      env.STRESS_FIREFOX_HOME = home
    }
    const project = args.includes('--all') ? [] : ['--project=chromium']
    await run(pnpm, ['exec', 'playwright', 'test', '-c', 'stress.config.ts', ...project], app, 1)
  } else {
    await run(process.execPath, [mode + '.mjs', server.url, ...args], app, 1)
  }
} catch (error) {
  if (!stop.signal.aborted) throw error
  process.exitCode = 130
} finally {
  await server?.close()
  rmSync(workspace, { recursive: true, force: true })
}
