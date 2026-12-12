import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const catalogPath = path.join(repoDir, 'scripts', 'catalog.json')
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
const checkOnly = process.argv.includes('--check')

const TEST_FILE_RE = /\.(?:test|spec)\.[cm]?[jt]sx?$/
const DEP_SECTIONS = ['dependencies', 'devDependencies']

const issues = []
let updatedManifests = 0
let syncedFiles = 0

// 1. Detect uncatalogued cross-manifest dependency drift and sync catalogued versions.
const seenPackages = new Map()

for (const manifestDir of catalog.manifests) {
  const pkgPath = path.join(repoDir, manifestDir, 'package.json')
  const raw = readFileSync(pkgPath, 'utf8')
  const pkg = JSON.parse(raw)
  const overrides = catalog.overrides?.[manifestDir] ?? {}
  let changed = false

  if (JSON.stringify(pkg.engines) !== JSON.stringify(catalog.engines)) {
    issues.push(`${manifestDir}/package.json: engines expected ${JSON.stringify(catalog.engines)}`)
    pkg.engines = structuredClone(catalog.engines)
    changed = true
  }

  if (pkg.packageManager !== catalog.packageManager) {
    issues.push(
      `${manifestDir}/package.json: packageManager "${pkg.packageManager}" !== "${catalog.packageManager}"`,
    )
    pkg.packageManager = catalog.packageManager
    changed = true
  }

  for (const section of DEP_SECTIONS) {
    const deps = pkg[section]
    if (!deps) continue

    for (const [depName, currentVersion] of Object.entries(deps)) {
      const expectedVersion = overrides[depName] ?? catalog.versions[depName]

      if (expectedVersion !== undefined) {
        if (currentVersion !== expectedVersion) {
          issues.push(
            `${manifestDir}/package.json (${section}): ${depName} "${currentVersion}" !== "${expectedVersion}"`,
          )
          deps[depName] = expectedVersion
          changed = true
        }
      } else {
        const list = seenPackages.get(depName) ?? []
        list.push({ manifestDir, version: currentVersion })
        seenPackages.set(depName, list)
      }
    }
  }

  if (!checkOnly && changed) {
    writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
    updatedManifests++
  }
}

for (const [depName, occurrences] of seenPackages.entries()) {
  if (occurrences.length < 2) continue
  const distinct = new Set(occurrences.map((item) => item.version))
  if (distinct.size > 1) {
    const detail = occurrences.map((item) => `${item.manifestDir}=${item.version}`).join(', ')
    issues.push(
      `Uncatalogued shared dependency "${depName}" has mismatched versions (${detail}). Add it to scripts/catalog.json.`,
    )
  }
}

// 2. Sync or verify shared React design-system & infrastructure files.
const { source, targets, files, directories } = catalog.reactShared

function syncSingleFile(relPath, targetTemplate) {
  const srcFile = path.join(repoDir, source, relPath)
  const dstFile = path.join(repoDir, targetTemplate, relPath)
  const srcBuf = readFileSync(srcFile)

  if (!existsSync(dstFile)) {
    issues.push(`Missing shared file ${targetTemplate}/${relPath} (source: ${source}/${relPath})`)
    if (!checkOnly) {
      mkdirSync(path.dirname(dstFile), { recursive: true })
      copyFileSync(srcFile, dstFile)
      syncedFiles++
    }
    return
  }

  const dstBuf = readFileSync(dstFile)
  if (!srcBuf.equals(dstBuf)) {
    issues.push(`Shared file drift: ${targetTemplate}/${relPath} differs from ${source}/${relPath}`)
    if (!checkOnly) {
      copyFileSync(srcFile, dstFile)
      syncedFiles++
    }
  }
}

for (const targetTemplate of targets) {
  for (const relPath of files) {
    syncSingleFile(relPath, targetTemplate)
  }

  for (const relDir of directories) {
    const srcDir = path.join(repoDir, source, relDir)
    const dstDir = path.join(repoDir, targetTemplate, relDir)
    const srcEntries = readdirSync(srcDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !TEST_FILE_RE.test(entry.name))
      .map((entry) => entry.name)
      .sort()

    for (const fileName of srcEntries) {
      syncSingleFile(path.posix.join(relDir, fileName), targetTemplate)
    }

    if (existsSync(dstDir)) {
      const srcSet = new Set(srcEntries)
      const extraDstEntries = readdirSync(dstDir, { withFileTypes: true })
        .filter(
          (entry) => entry.isFile() && !TEST_FILE_RE.test(entry.name) && !srcSet.has(entry.name),
        )
        .map((entry) => entry.name)

      for (const extra of extraDstEntries) {
        issues.push(
          `Unexpected extra UI file ${targetTemplate}/${relDir}/${extra} not present in ${source}/${relDir}`,
        )
      }
    }
  }
}

if (checkOnly) {
  if (issues.length > 0) {
    console.error('Template sync check failed:\n')
    for (const issue of issues) {
      console.error(`  - ${issue}`)
    }
    console.error('\nRun `pnpm sync` to align template versions and shared files.')
    process.exit(1)
  }
  console.log('All template versions and shared React files are in sync.')
} else {
  console.log(
    `Synced ${updatedManifests} package manifest(s) and ${syncedFiles} shared file(s) (${issues.length} drift item(s) resolved).`,
  )
}
