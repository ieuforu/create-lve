const RESTYLE_PREFIXES = [
  'bg-',
  'border',
  'rounded',
  'shadow',
  'ring',
  'outline',
  'text-',
  'font-',
  'leading-',
  'tracking-',
  'p-',
  'px-',
  'py-',
  'pt-',
  'pb-',
  'pl-',
  'pr-',
  'ps-',
  'pe-',
]

const EXEMPT_LAYOUT_CONTAINERS = new Set([
  'CardContent',
  'DialogBody',
  'TabsContent',
  'ErrorBoundary',
])

function stripVariants(token) {
  let current = token.trim()
  while (current.includes(':')) {
    const idx = current.indexOf(':')
    if (current.slice(0, idx).includes('[')) break
    current = current.slice(idx + 1)
  }
  return current.startsWith('!') ? current.slice(1) : current
}

function isRestyleClass(token) {
  const base = stripVariants(token)
  if (!base) return false
  return RESTYLE_PREFIXES.some((prefix) =>
    prefix.endsWith('-')
      ? base.startsWith(prefix)
      : base === prefix || base.startsWith(`${prefix}-`),
  )
}

function extractStaticStrings(node) {
  if (!node) return []
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return [node.value]
  }
  if (node.type === 'TemplateLiteral') {
    return node.quasis.map((q) => q.value.cooked ?? '')
  }
  if (node.type === 'JSXExpressionContainer') {
    return extractStaticStrings(node.expression)
  }
  if (node.type === 'CallExpression') {
    return node.arguments.flatMap((arg) => extractStaticStrings(arg))
  }
  if (node.type === 'ConditionalExpression') {
    return [...extractStaticStrings(node.consequent), ...extractStaticStrings(node.alternate)]
  }
  if (node.type === 'LogicalExpression') {
    return extractStaticStrings(node.right)
  }
  return []
}

const plugin = {
  meta: {
    name: 'ds',
  },
  rules: {
    'no-restyle': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Disallow visual restyle classes on design-system primitives outside src/components/ui; keep external className for layout only.',
        },
        messages: {
          noRestyle:
            "Do not restyle UI primitive <{{component}}> with '{{className}}'. Keep external className for layout only, or add a formal variant in src/components/ui.",
        },
      },
      create(context) {
        const filename = context.filename ?? ''
        if (filename.replaceAll('\\', '/').includes('/src/components/ui/')) {
          return {}
        }

        const uiComponents = new Map()

        return {
          ImportDeclaration(node) {
            const source = node.source?.value
            if (typeof source !== 'string') return
            if (source !== '#/components/ui' && !source.startsWith('#/components/ui/')) return

            for (const spec of node.specifiers) {
              if (spec.type !== 'ImportSpecifier') continue
              const importedName = spec.imported?.name
              const localName = spec.local?.name
              if (
                importedName &&
                localName &&
                /^[A-Z]/.test(importedName) &&
                !EXEMPT_LAYOUT_CONTAINERS.has(importedName)
              ) {
                uiComponents.set(localName, importedName)
              }
            }
          },
          JSXOpeningElement(node) {
            if (node.name?.type !== 'JSXIdentifier') return
            const localName = node.name.name
            const componentName = uiComponents.get(localName)
            if (!componentName) return

            for (const attr of node.attributes) {
              if (attr.type !== 'JSXAttribute' || attr.name?.name !== 'className') continue
              const rawStrings = extractStaticStrings(attr.value)
              for (const str of rawStrings) {
                for (const token of str.split(/\s+/)) {
                  if (isRestyleClass(token)) {
                    context.report({
                      node: attr,
                      messageId: 'noRestyle',
                      data: {
                        component: componentName,
                        className: token,
                      },
                    })
                    return
                  }
                }
              }
            }
          },
        }
      },
    },
  },
}

export default plugin
