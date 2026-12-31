import assert from 'node:assert/strict'
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { assertSafeToClear } from '../config.js'

const repoDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const cliPath = path.join(repoDir, 'index.js')
const { version } = JSON.parse(readFileSync(path.join(repoDir, 'package.json'), 'utf8'))
const expectedPackageManager = 'pnpm@12.4.2'

function runCli(args, options = {}) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd: options.cwd ?? repoDir,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', ...options.env },
  })
}

function output(result) {
  return `${result.stdout}\n${result.stderr}`
}

function temporaryDirectory(t) {
  const directory = mkdtempSync(path.join(tmpdir(), 'create-lve-test-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  return directory
}

test('prints help and version without entering the creation flow', () => {
  const help = runCli(['--help'])
  assert.equal(help.status, 0, help.stderr)
  assert.match(help.stdout, /用法：create-lve/)
  assert.doesNotMatch(help.stdout, /--template/)
  assert.match(help.stdout, /--yes/)
  assert.match(help.stdout, /--no-git/)

  const versionResult = runCli(['--version'])
  assert.equal(versionResult.status, 0, versionResult.stderr)
  assert.equal(versionResult.stdout.trim(), version)
})

test('creates the React template without installing dependencies', (t) => {
  const parent = temporaryDirectory(t)
  const target = path.join(parent, 'react-starter')
  const result = runCli([target, '--no-install'])

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /lve v\d+\.\d+\.\d+/)
  assert.match(result.stdout, /Ready in \d+\.\d+s/)
  assert.doesNotMatch(result.stdout, /代码已格式化/)
  assert.doesNotMatch(result.stdout, /你的起点/)
  assert.equal(existsSync(path.join(target, '.gitignore')), true)
  assert.equal(existsSync(path.join(target, '_gitignore')), false)
  assert.equal(existsSync(path.join(target, '.env.example')), true)
  assert.equal(existsSync(path.join(target, '.DS_Store')), false)
  assert.equal(existsSync(path.join(target, '.env.local')), false)
  assert.equal(existsSync(path.join(target, 'node_modules')), false)
  assert.equal(existsSync(path.join(target, '.tanstack')), false)
  assert.equal(existsSync(path.join(target, 'playwright-report')), false)
  assert.equal(existsSync(path.join(target, 'test-results')), false)
  assert.equal(existsSync(path.join(target, 'src/routeTree.gen.ts')), false)

  assert.match(
    readFileSync(path.join(target, 'THIRD_PARTY_NOTICES.md'), 'utf8'),
    /Copyright 2025 OpenAI/,
  )
  const pkg = JSON.parse(readFileSync(path.join(target, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'react-starter')
  assert.equal(pkg.packageManager, expectedPackageManager)
  assert.equal(pkg.engines.node, '^22.18.0 || >=24.12.0')
  assert.match(
    readFileSync(path.join(target, 'index.html'), 'utf8'),
    /<title>react-starter<\/title>/,
  )
})

test('--yes uses the react-app default when no directory is provided', (t) => {
  const cwd = temporaryDirectory(t)
  const result = runCli(['--yes', '--no-install', '--no-git'], { cwd })

  assert.equal(result.status, 0, output(result))
  assert.match(result.stdout, /项目目录  react-app/)
  const target = path.join(cwd, 'react-app')
  const pkg = JSON.parse(readFileSync(path.join(target, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'react-app')
  assert.equal(existsSync(path.join(target, 'vite.config.ts')), true)
  assert.equal(existsSync(path.join(target, 'src/routes/index.tsx')), true)
})

test('--yes uses the provided directory when specified', (t) => {
  const parent = temporaryDirectory(t)
  const target = path.join(parent, 'yes-starter')
  const result = runCli([target, '--yes', '--no-install'])

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /项目目录/)
  assert.equal(existsSync(path.join(target, 'vite.config.ts')), true)
  assert.equal(existsSync(path.join(target, 'src/routes/index.tsx')), true)
})

test('--no-git skips repository initialization', (t) => {
  const parent = temporaryDirectory(t)
  const target = path.join(parent, 'no-git-starter')
  const result = runCli([target, '--no-install', '--no-git'])

  assert.equal(result.status, 0, result.stderr)
  assert.equal(existsSync(path.join(target, '.git')), false)
})

test('does not create a nested repository below an existing Git root', (t) => {
  const parent = temporaryDirectory(t)
  mkdirSync(path.join(parent, '.git'))
  const target = path.join(parent, 'apps', 'web')
  const result = runCli([target, '--no-install'])

  assert.equal(result.status, 0, result.stderr)
  assert.equal(existsSync(path.join(target, '.git')), false)
})

test(
  'detects the repository above a linked parent directory',
  { skip: process.platform === 'win32' },
  (t) => {
    const parent = temporaryDirectory(t)
    const repo = path.join(parent, 'repo')
    mkdirSync(path.join(repo, '.git'), { recursive: true })
    mkdirSync(path.join(repo, 'apps'))
    symlinkSync(path.join(repo, 'apps'), path.join(parent, 'linked-apps'), 'dir')

    const result = runCli(['linked-apps/web', '--no-install'], { cwd: parent })

    assert.equal(result.status, 0, output(result))
    assert.equal(existsSync(path.join(repo, 'apps/web/.git')), false)
  },
)

test('scaffolds in a Git-only directory without reinitializing it', (t) => {
  const cwd = temporaryDirectory(t)
  const git = path.join(cwd, '.git')
  mkdirSync(git)
  writeFileSync(path.join(git, 'keep'), 'history')

  const result = runCli(['.', '--no-install'], { cwd })

  assert.equal(result.status, 0, output(result))
  assert.deepEqual(readdirSync(git), ['keep'])
  assert.equal(readFileSync(path.join(git, 'keep'), 'utf8'), 'history')
  assert.equal(existsSync(path.join(cwd, 'package.json')), true)
})

test('preserves worktree pointers and skips Git with or without --no-git', (t) => {
  for (const flags of [[], ['--no-git']]) {
    const parent = temporaryDirectory(t)
    const target = path.join(parent, 'web')
    mkdirSync(target)
    const git = path.join(target, '.git')
    const trace = path.join(parent, 'git.trace')
    const pointer = 'gitdir: ../repo/.git/worktrees/web\n'
    writeFileSync(git, pointer)

    const result = runCli([target, '--yes', '--no-install', ...flags], {
      env: { GIT_TRACE: trace },
    })

    assert.equal(result.status, 0, output(result))
    assert.equal(existsSync(trace), false)
    assert.equal(readFileSync(git, 'utf8'), pointer)
    assert.equal(existsSync(path.join(target, 'package.json')), true)
  }
})

test('refuses to clear a populated Git root or worktree before offering overwrite', (t) => {
  for (const worktree of [false, true]) {
    const cwd = temporaryDirectory(t)
    const git = path.join(cwd, '.git')
    if (!worktree) mkdirSync(git)
    const metadata = worktree ? git : path.join(git, 'HEAD')
    writeFileSync(metadata, 'untouched')
    writeFileSync(path.join(cwd, 'README.md'), 'keep')

    const result = runCli(['.', '--yes', '--no-install', '--no-git'], { cwd })

    assert.equal(result.status, 1)
    assert.match(output(result), /Git 仓库已有其他文件，不能清空/)
    assert.equal(readFileSync(metadata, 'utf8'), 'untouched')
    assert.equal(readFileSync(path.join(cwd, 'README.md'), 'utf8'), 'keep')
    assert.equal(existsSync(path.join(cwd, 'package.json')), false)
  }
})

test('rejects targets inside Git metadata', (t) => {
  const cwd = temporaryDirectory(t)
  for (const target of ['.git', '.git/objects']) {
    const result = runCli([target, '--no-install'], { cwd })
    assert.equal(result.status, 1)
    assert.match(output(result), /不能在 \.git 内创建项目/)
    assert.equal(existsSync(path.join(cwd, '.git')), false)
  }
})

test('rejects a bare repository and its descendants, even with --no-git', (t) => {
  const cwd = temporaryDirectory(t)
  writeFileSync(path.join(cwd, 'HEAD'), 'ref: refs/heads/main\n')
  mkdirSync(path.join(cwd, 'objects'))
  mkdirSync(path.join(cwd, 'refs'))
  for (const target of ['.', 'objects/new']) {
    const result = runCli([target, '--no-install', '--no-git'], { cwd })
    assert.equal(result.status, 1)
    assert.match(output(result), /Git 元数据目录/)
  }
  assert.deepEqual(readdirSync(path.join(cwd, 'objects')), [])
})

test('the overwrite preflight detects nested repositories, worktrees and bare repos', async (t) => {
  for (const kind of ['repository', 'worktree', 'bare']) {
    const cwd = temporaryDirectory(t)
    const repo = path.join(cwd, 'projects', 'app')
    mkdirSync(repo, { recursive: true })
    if (kind === 'repository') mkdirSync(path.join(repo, '.git'))
    if (kind === 'worktree') writeFileSync(path.join(repo, '.git'), 'gitdir: ../metadata')
    if (kind === 'bare') {
      writeFileSync(path.join(repo, 'HEAD'), 'ref: refs/heads/main\n')
      mkdirSync(path.join(repo, 'objects'))
      mkdirSync(path.join(repo, 'refs'))
    }
    await assert.rejects(assertSafeToClear(cwd), /包含 Git 仓库/)
  }
})

test(
  'rejects links into or out of .git and never follows links while clearing',
  { skip: process.platform === 'win32' },
  async (t) => {
    const cwd = temporaryDirectory(t)
    const git = path.join(cwd, 'repo', '.git')
    const external = path.join(cwd, 'external')
    mkdirSync(git, { recursive: true })
    mkdirSync(external)
    symlinkSync(external, path.join(git, 'objects'), 'dir')
    symlinkSync(git, path.join(cwd, 'alias'), 'dir')
    for (const target of ['repo/.git/objects/new', 'alias/new']) {
      const result = runCli([target, '--no-install'], { cwd })
      assert.equal(result.status, 1)
      assert.match(output(result), /不能在 \.git 内创建项目/)
    }
    symlinkSync(path.join(cwd, 'repo'), path.join(external, 'link'), 'dir')
    await assertSafeToClear(external)
    assert.deepEqual(readdirSync(external), ['link'])
    assert.equal(existsSync(git), true)
  },
)

test(
  'stops if the installer check changes a Git-only directory',
  { skip: process.platform === 'win32' },
  (t) => {
    const cwd = temporaryDirectory(t)
    mkdirSync(path.join(cwd, 'web', '.git'), { recursive: true })
    writeFileSync(path.join(cwd, 'pnpm'), '#!/bin/sh\necho keep > web/README.md\necho 12.4.2\n', {
      mode: 0o755,
    })
    const result = runCli(['web'], { cwd, env: { PATH: cwd } })
    assert.equal(result.status, 1)
    assert.match(output(result), /项目目录已发生变化/)
    assert.equal(readFileSync(path.join(cwd, 'web', 'README.md'), 'utf8'), 'keep\n')
    assert.equal(existsSync(path.join(cwd, 'web', 'package.json')), false)
  },
)

test('refuses a non-empty directory without modifying it in a non-interactive terminal', (t) => {
  const parent = temporaryDirectory(t)
  const target = path.join(parent, 'existing-project')
  const sentinel = path.join(target, 'keep-me.txt')
  mkdirSync(target)
  writeFileSync(sentinel, 'untouched')

  const result = runCli([target, '--no-install'])

  assert.equal(result.status, 1)
  assert.match(output(result), /目录非空/)
  assert.equal(readFileSync(sentinel, 'utf8'), 'untouched')
  assert.equal(existsSync(path.join(target, 'package.json')), false)
})

test(
  'rejects a path that reaches the CLI installation through a symlinked parent',
  { skip: process.platform === 'win32' },
  (t) => {
    const parent = temporaryDirectory(t)
    const alias = path.join(parent, 'cli-alias')
    symlinkSync(repoDir, alias, 'dir')

    const result = runCli([path.join(alias, 'node_modules'), '--no-install'])

    assert.equal(result.status, 1)
    assert.match(output(result), /不能覆盖 create-lve 自身的安装目录/)
  },
)

test('rejects unknown options', () => {
  for (const args of [['--unknown'], ['--template', 'react']]) {
    const result = runCli(args)
    assert.equal(result.status, 1)
    assert.match(output(result), /未知选项/)
  }
})

test('the npm package contains required files without generated artifacts', () => {
  const result = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: repoDir,
    encoding: 'utf8',
  })

  assert.equal(result.status, 0, result.stderr)
  const packed = JSON.parse(result.stdout)
  const { files } = Array.isArray(packed) ? packed[0] : Object.values(packed)[0]
  const paths = new Set(files.map((file) => file.path))
  assert.equal(paths.has('LICENSE'), true)
  for (const file of [
    '_gitignore',
    '.env.example',
    'AGENTS.md',
    'README.md',
    'src/app/RoutePending.tsx',
    'src/lib/preloadError.ts',
    'e2e/starter.spec.ts',
    'oxlint-ds-plugin.mjs',
    'THIRD_PARTY_NOTICES.md',
    'src/components/ui/animate-layout.module.css',
    'src/components/ui/animate-layout.tsx',
    'src/components/ui/button.module.css',
    'src/components/ui/circular-progress.tsx',
    'src/components/ui/copy-tooltip.tsx',
    'src/components/ui/date-range-picker.tsx',
    'src/components/ui/loading-dots.module.css',
    'src/components/ui/loading-dots.tsx',
    'src/components/ui/toast.tsx',
    'src/features/home/HomePage.tsx',
    'src/lib/theme.ts',
    'src/lib/useDocumentTheme.ts',
    'src/lib/useBreakpoint.ts',
    'src/components/ui/toolbar.tsx',
    'src/components/ui/theme-scope.tsx',
  ]) {
    assert.equal(paths.has(`template-react/${file}`), true, file)
  }
  assert.equal(paths.has('template-react/src/features/landing/LandingPage.tsx'), false)
  assert.equal(paths.has('template-react/src/features/mint/MintShowcase.tsx'), false)
  assert.equal(paths.has('template-react/components.json'), false)
  assert.equal(paths.has('template-react/src/features/home/HomePage.test.tsx'), false)
  assert.equal(paths.has('template-react/e2e/home.spec.ts'), false)
  assert.equal(paths.has('template-react/src/styles/shadcn.css'), false)
  assert.equal(paths.has('template-react/src/routeTree.gen.ts'), false)
  for (const file of paths) {
    if (file !== 'template-react/.env.example') {
      assert.doesNotMatch(file, /\/(?:\.env(?:\..*)?|\.DS_Store)$/i)
    }
    assert.doesNotMatch(file, /^(?:preview|test)\//)
  }
  assert.equal(
    [...paths].some((file) => path.posix.basename(file) === 'pnpm-lock.yaml'),
    false,
  )
  assert.equal(
    [...paths].some((file) => file.includes('/dist/')),
    false,
  )
  assert.equal(
    [...paths].some((file) => file.includes('/.tanstack/')),
    false,
  )
  assert.equal(
    [...paths].some((file) => file.includes('playwright-report') || file.includes('test-results')),
    false,
  )
  assert.equal(
    [...paths].some((file) => file.includes('node_modules')),
    false,
  )
})
