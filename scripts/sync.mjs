import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const catalogPath = path.join(repoDir, 'scripts', 'catalog.json')
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
const checkOnly = process.argv.includes('--check')

const DEP_SECTIONS = ['dependencies', 'devDependencies']

const issues = []
let updatedManifests = 0

// Detect uncatalogued cross-manifest dependency drift and sync catalogued versions.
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

if (checkOnly) {
  if (issues.length > 0) {
    console.error('Manifest sync check failed:\n')
    for (const issue of issues) {
      console.error(`  - ${issue}`)
    }
    console.error('\nRun `pnpm sync` to align manifest versions.')
    process.exit(1)
  }
  console.log('All manifest versions are in sync.')
} else {
  console.log(
    `Synced ${updatedManifests} package manifest(s) (${issues.length} drift item(s) resolved).`,
  )
}
