import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const repoDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const pluginPath = path.join(repoDir, 'template-react', 'oxlint-ds-plugin.mjs')
const oxlintBin = path.join(
  repoDir,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'oxlint.cmd' : 'oxlint',
)

function lintFixture(t, relativePath, source) {
  const dir = mkdtempSync(path.join(tmpdir(), 'create-lve-ds-plugin-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))

  const configPath = path.join(dir, '.oxlintrc.json')
  writeFileSync(
    configPath,
    JSON.stringify({
      jsPlugins: [pluginPath],
      rules: {
        'ds/no-restyle': 'error',
      },
    }),
  )

  const targetPath = path.join(dir, relativePath)
  mkdirSync(path.dirname(targetPath), { recursive: true })
  writeFileSync(targetPath, source)

  return spawnSync(oxlintBin, ['--config', configPath, '--format', 'json', targetPath], {
    cwd: dir,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })
}

function diagnostics(result) {
  const parsed = JSON.parse(result.stdout)
  return parsed.diagnostics ?? []
}

test('flags visual restyle classes on named UI primitive imports and variant helpers', (t) => {
  const result = lintFixture(
    t,
    'src/features/demo/Page.tsx',
    `import { Button, buttonVariants } from '#/components/ui/button'

export function Page() {
  return (
    <div>
      <Button className="mt-4 hover:bg-red-500">Bad</Button>
      <Button className="inset-ring-2">Restyled</Button>
      <a href="/" className={buttonVariants({ variant: 'outline', className: 'px-6' })}>
        Link
      </a>
    </div>
  )
}
`,
  )

  assert.equal(result.status, 1)
  const items = diagnostics(result)
  assert.equal(items.length, 3)
  assert.match(items[0].message, /<Button>.*hover:bg-red-500/)
  assert.match(items[1].message, /<Button>.*inset-ring-2/)
  assert.match(items[2].message, /buttonVariants\(\).*px-6/)
})

test('flags visual restyle classes on namespace imports, destructuring, and aliases', (t) => {
  const result = lintFixture(
    t,
    'src/features/demo/NamespacePage.tsx',
    `import * as UI from '#/components/ui'

const { Button: DestructuredButton, badgeVariants } = UI
const AliasedButton = UI.Button

export function NamespacePage() {
  return (
    <div>
      <UI.Button className="rounded-full">Bad</UI.Button>
      <DestructuredButton className="bg-red-500">Bad</DestructuredButton>
      <AliasedButton className="p-4">Bad</AliasedButton>
      <a href="/" className={UI.badgeVariants({ className: 'bg-red-500' })}>
        Tag
      </a>
      <a href="/" className={badgeVariants({ className: 'border-red-500' })}>
        Tag 2
      </a>
    </div>
  )
}
`,
  )

  assert.equal(result.status, 1)
  const items = diagnostics(result)
  assert.equal(items.length, 5)
  assert.match(items[0].message, /<Button>.*rounded-full/)
  assert.match(items[1].message, /<Button>.*bg-red-500/)
  assert.match(items[2].message, /<Button>.*p-4/)
  assert.match(items[3].message, /badgeVariants\(\).*bg-red-500/)
  assert.match(items[4].message, /badgeVariants\(\).*border-red-500/)
})

test('tracks local and module const className bindings while respecting lexical shadowing', (t) => {
  const result = lintFixture(
    t,
    'src/features/demo/ConstPage.tsx',
    `import { Button, buttonVariants } from '#/components/ui/button'

export function BadA() {
  const cls = 'mt-2 bg-red-500'
  return <Button className={cls}>Bad local</Button>
}

export function BadB() {
  return (
    <>
      <Button className={TRAILING_BAD}>Bad bottom const</Button>
      <a href="/" className={buttonVariants({ className: CHAINED_BAD })}>
        Bad chained
      </a>
    </>
  )
}

export function SafeShadowing({ TRAILING_BAD }: { TRAILING_BAD?: string }) {
  const cls = 'mt-4 w-full'
  return (
    <>
      <Button className={cls}>Safe sibling const</Button>
      <Button className={TRAILING_BAD}>Safe param shadow</Button>
    </>
  )
}

const TRAILING_BAD = 'px-8'
const CHAINED_BAD = TRAILING_BAD
`,
  )

  assert.equal(result.status, 1)
  const items = diagnostics(result)
  assert.equal(items.length, 3)
  assert.match(items[0].message, /<Button>.*bg-red-500/)
  assert.match(items[1].message, /<Button>.*px-8/)
  assert.match(items[2].message, /buttonVariants\(\).*px-8/)
})

test('allows layout classes, text alignment utilities, and exempt layout containers', (t) => {
  const result = lintFixture(
    t,
    'src/features/demo/ValidPage.tsx',
    `import * as UI from '#/components/ui'
import { Button, CardContent, DialogBody, TabsContent } from '#/components/ui'

const { CardContent: DestructuredCardContent } = UI

export function ValidPage() {
  return (
    <div>
      <Button className="mt-4 w-full text-center text-balance">Good</Button>
      <UI.Button className="flex-1 self-start">Good</UI.Button>
      <CardContent className="bg-muted p-6">Allowed container</CardContent>
      <UI.CardContent className="p-8">Allowed namespace container</UI.CardContent>
      <DestructuredCardContent className="bg-card">Allowed destructured</DestructuredCardContent>
      <DialogBody className="px-6">Allowed body</DialogBody>
      <TabsContent value="a" className="pt-4">Allowed panel</TabsContent>
    </div>
  )
}
`,
  )

  assert.equal(result.status, 0, result.stdout || result.stderr)
  assert.equal(diagnostics(result).length, 0)
})

test('exempts files inside src/components/ui', (t) => {
  const result = lintFixture(
    t,
    'src/components/ui/custom.tsx',
    `import { Button } from '#/components/ui/button'

export function CustomButton() {
  return <Button className="bg-brand px-6">Internal</Button>
}
`,
  )

  assert.equal(result.status, 0, result.stdout || result.stderr)
  assert.equal(diagnostics(result).length, 0)
})
