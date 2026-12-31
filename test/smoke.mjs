import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import {
  copyFileSync,
  cpSync,
  statSync,
  readdirSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const repoDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const cliPath = path.join(repoDir, 'index.js')
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const offline = process.argv.includes('--offline')
const browser = offline || process.env.LVE_BROWSER_TESTS === '1'
const workspace = mkdtempSync(path.join(tmpdir(), 'create-lve-smoke-'))

function run(command, args, cwd = repoDir) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      NO_COLOR: '1',
      ...(args[0] === 'test:e2e' ? { CI: '1', VITE_API_URL: '/api' } : {}),
    },
    stdio: 'inherit',
  })

  if (result.error) throw result.error
  assert.equal(result.status, 0, `${command} ${args.join(' ')} failed`)
}

// Allow some dependency drift above the clean starter build.
const gzipBudgetKiB = { '.js': 155, '.css': 19 }

function checkAssets(target) {
  const dir = path.join(target, 'dist', 'assets')
  const files = readdirSync(dir, { recursive: true })
  for (const [ext, limit] of Object.entries(gzipBudgetKiB)) {
    const assets = files.filter((name) => name.endsWith(ext))
    assert.ok(assets.length, `No ${ext} chunks found in dist/assets. Check the build output path.`)
    const bytes = assets.reduce(
      (sum, name) => sum + gzipSync(readFileSync(path.join(dir, name))).length,
      0,
    )
    console.log(
      `Starter assets ${ext} · ${assets.length} files · ${(bytes / 1024).toFixed(1)} / ${limit} KiB gzip across all chunks`,
    )
    assert.ok(
      bytes <= limit * 1024,
      `Starter ${ext} (${bytes} bytes) exceeds the ${limit} KiB gzip budget. Inspect the build output for new imports or dependency changes.`,
    )
  }
}

try {
  const target = path.join(workspace, 'react-app')

  run(process.execPath, [cliPath, target, ...(offline ? ['--no-git', '--no-install'] : [])])
  if (offline) {
    const lock = path.join(repoDir, 'template-react', 'pnpm-lock.yaml')
    assert.ok(existsSync(lock), 'Install template-react dependencies once before offline checks')
    copyFileSync(lock, path.join(target, 'pnpm-lock.yaml'))
    run(pnpm, ['install', '--offline', '--frozen-lockfile'], target)
  }
  assert.equal(existsSync(path.join(target, 'src/routes/contracts.tsx')), false)
  assert.equal(existsSync(path.join(target, '.gitignore')), true)
  assert.equal(existsSync(path.join(target, '_gitignore')), false)

  const pkg = JSON.parse(readFileSync(path.join(target, 'package.json'), 'utf8'))
  assert.match(pkg.packageManager, /^pnpm@\d+\.\d+\.\d+$/)

  // Simulate a new clone with no generated routes or incremental artifacts.
  rmSync(path.join(target, 'src/routeTree.gen.ts'), { force: true })
  rmSync(path.join(target, 'node_modules/.tmp'), { recursive: true, force: true })
  rmSync(path.join(target, '.tanstack'), { recursive: true, force: true })
  run(pnpm, ['--dir', target, 'build'])
  assert.equal(existsSync(path.join(target, 'src/routeTree.gen.ts')), true)
  run(pnpm, ['--dir', target, 'check'])
  checkAssets(target)
  if (browser) {
    cpSync(path.join(repoDir, 'test/contracts'), target, {
      recursive: true,
      force: false,
      filter: (src, dest) => {
        if (existsSync(dest))
          assert.ok(statSync(src).isDirectory() && statSync(dest).isDirectory(), dest)
        return true
      },
    })
    if (!offline) run(pnpm, ['exec', 'playwright', 'install', '--with-deps', 'chromium'], target)
    run(pnpm, ['test:e2e', '--retries=0'], target)
  }
} finally {
  rmSync(workspace, { recursive: true, force: true })
}
