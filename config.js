import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'
import fs from 'fs-extra'
import { execFileSync, execSync, spawn } from 'node:child_process'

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

  const documentPath = path.join(targetDir, 'index.html')
  if (fs.existsSync(documentPath)) {
    let content = await fs.readFile(documentPath, 'utf-8')
    content = content.replace(/<title>.*?<\/title>/, `<title>${ctx.name}</title>`)
    content = content.replaceAll('__APP_NAME__', ctx.name)
    await fs.writeFile(documentPath, content)
  }
}

function isGitMetadata(name) {
  return name.toLowerCase() === '.git'
}

// Bare repositories and separate Git directories need not be named .git.
function isGitDirectory(directory) {
  return ['HEAD', 'objects', 'refs'].every((name) =>
    fs.lstatSync(path.join(directory, name), { throwIfNoEntry: false }),
  )
}

async function assertSafeToClear(targetDir, signal) {
  // Check the entire tree before removing the first entry. Never descend into links.
  const pending = [targetDir]
  while (pending.length) {
    signal?.throwIfAborted()
    const directory = pending.pop()
    const children = await fs.readdir(directory, { withFileTypes: true })
    for (const child of children) {
      if (isGitMetadata(child.name) || (child.name === 'HEAD' && isGitDirectory(directory))) {
        throw new Error(`目录中包含 Git 仓库，不能清空：${directory}。请使用空子目录。`)
      }
      if (child.isDirectory()) pending.push(path.join(directory, child.name))
    }
  }
}

async function initializeProject(ctx) {
  if (ctx.initGit) {
    try {
      execFileSync('git', ['init'], { cwd: ctx.targetDir, stdio: 'ignore' })
    } catch {}
  }

  const oldGit = path.join(ctx.targetDir, '_gitignore')
  if (fs.existsSync(oldGit)) {
    await fs.move(oldGit, path.join(ctx.targetDir, '.gitignore'))
  }
}

export {
  __dirname,
  runTask,
  getPackageManagerVersion,
  applyProjectTransform,
  assertSafeToClear,
  initializeProject,
  isGitDirectory,
  isGitMetadata,
}
