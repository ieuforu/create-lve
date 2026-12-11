import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'
import fs from 'fs-extra'
import { execSync, spawn } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function runTask(command, args, cwd, { signal } = {}) {
  return new Promise((resolve, reject) => {
    let output = ''
    const child = spawn(command, args, {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
      signal,
    })
    const capture = (chunk) => {
      output = (output + chunk).slice(-8000)
    }
    child.stdout.setEncoding('utf8').on('data', capture)
    child.stderr.setEncoding('utf8').on('data', capture)
    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) return resolve()
      const error = new Error(
        `${command} ${args.join(' ')} 执行失败${code === null ? '' : `（退出码 ${code}）`}。`,
      )
      error.output = stripVTControlCharacters(output).trim().split('\n').slice(-12).join('\n')
      reject(error)
    })
  })
}

function getPackageManagerVersion(pkgManager) {
  try {
    return execSync(`${pkgManager} --version`, {
      encoding: 'utf-8',
      timeout: 5000,
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim()
  } catch {
    throw new Error(
      `未找到可用的 ${pkgManager}。请先安装 ${pkgManager}，或添加 --no-install 仅生成项目文件。`,
    )
  }
}

async function applyProjectTransform(ctx) {
  const { targetDir } = ctx

  const pkgPath = path.join(targetDir, 'package.json')
  const pkg = await fs.readJson(pkgPath)
  pkg.name = ctx.name
  if (ctx.pkgManagerVersion) pkg.packageManager = `${ctx.pkgManager}@${ctx.pkgManagerVersion}`
  await fs.writeJson(pkgPath, pkg, { spaces: 2 })

  const documentPath = path.join(
    targetDir,
    ctx.framework === 'solid'
      ? 'src/Document.tsx'
      : ctx.framework === 'react-rsbuild'
        ? 'rsbuild.config.ts'
        : 'index.html',
  )
  if (fs.existsSync(documentPath)) {
    let content = await fs.readFile(documentPath, 'utf-8')
    content = content.replace(/<title>.*?<\/title>/, `<title>${ctx.name}</title>`)
    content = content.replaceAll('__APP_NAME__', ctx.name)
    await fs.writeFile(documentPath, content)
  }
}

async function cleanupTemplate(ctx) {
  const toRemove = [
    'pnpm-lock.yaml',
    'bun.lock',
    'bun.lockb',
    'node_modules',
    'dist',
    '.tanstack',
    'coverage',
    'playwright-report',
    'test-results',
  ]
  await Promise.all(toRemove.map((file) => fs.remove(path.join(ctx.targetDir, file))))

  if (ctx.initGit) {
    try {
      execSync('git init', { cwd: ctx.targetDir, stdio: 'ignore' })
    } catch {}
  }

  const oldGit = path.join(ctx.targetDir, '_gitignore')
  if (fs.existsSync(oldGit)) {
    await fs.move(oldGit, path.join(ctx.targetDir, '.gitignore'))
  }
}

async function installDependencies(
  ctx,
  { signal, onStep = (_title, _completed, task) => task() } = {},
) {
  await onStep('安装依赖', '依赖已安装', () =>
    runTask(ctx.pkgManager, ['install'], ctx.targetDir, { signal }),
  )
}

export {
  __dirname,
  runTask,
  getPackageManagerVersion,
  applyProjectTransform,
  cleanupTemplate,
  installDependencies,
}
