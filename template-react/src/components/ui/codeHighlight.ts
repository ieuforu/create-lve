import { refractor } from 'refractor'
import docker from 'refractor/docker'
import toml from 'refractor/toml'
import tsx from 'refractor/tsx'

refractor.register(tsx)
refractor.register(docker)
refractor.register(toml)
refractor.alias('json', 'jsonc')

type Kind = 'keyword' | 'string' | 'number' | 'comment' | 'name' | 'operator' | 'plain'
type Token = { text: string; kind: Kind }
type Node = ReturnType<typeof refractor.highlight>['children'][number]

const colors = new Map<string, Kind>([
  ['keyword', 'keyword'],
  ['boolean', 'keyword'],
  ['builtin', 'keyword'],
  ['string', 'string'],
  ['attr-value', 'string'],
  ['regex', 'string'],
  ['inserted', 'string'],
  ['number', 'number'],
  ['constant', 'number'],
  ['deleted', 'number'],
  ['comment', 'comment'],
  ['prolog', 'comment'],
  ['function', 'name'],
  ['class-name', 'name'],
  ['tag', 'name'],
  ['property', 'name'],
  ['selector', 'name'],
  ['attr-name', 'name'],
  ['operator', 'operator'],
])

// Keep only text and known token roles. Never render markup from the grammar.
export function highlight(code: string, language: string): Token[] {
  const id = language.trim().toLowerCase()
  if (!refractor.registered(id)) return [{ text: code, kind: 'plain' }]
  const tokens: Token[] = []
  function visit(node: Node, kind: Kind) {
    if (node.type === 'text') {
      const last = tokens.at(-1)
      if (last?.kind === kind) last.text += node.value
      else tokens.push({ text: node.value, kind })
    } else if (node.type === 'element') {
      const classes = node.properties.className
      if (Array.isArray(classes)) {
        for (const name of classes) {
          const match = colors.get(String(name))
          if (match) {
            kind = match
            break
          }
        }
      }
      for (const child of node.children) visit(child, kind)
    }
  }
  for (const node of refractor.highlight(code, id).children) visit(node, 'plain')
  return tokens
}
