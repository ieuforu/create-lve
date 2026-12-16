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

const ALLOWED_LAYOUT_CLASSES = new Set([
  'text-left',
  'text-center',
  'text-right',
  'text-justify',
  'text-start',
  'text-end',
  'text-wrap',
  'text-nowrap',
  'text-balance',
  'text-pretty',
  'text-ellipsis',
  'text-clip',
])

// Page-level (src/features, src/app) Tailwind is for layout only: display, position, flex/grid,
// gap, margin, padding, sizing, overflow, and responsive variants. Visual styling (color, type,
// borders, radius, shadow, motion) belongs in co-located *.module.css or UI primitive props.
const PAGE_VISUAL_PREFIXES = [
  'bg-',
  'text-',
  'font-',
  'leading-',
  'tracking-',
  'border',
  'divide',
  'rounded',
  'shadow',
  'ring',
  'outline',
  'fill-',
  'stroke-',
  'decoration-',
  'underline-offset-',
  'opacity-',
  'transition',
  'duration-',
  'ease-',
  'delay-',
  'animate-',
  'blur',
  'backdrop-',
  'drop-shadow',
  'from-',
  'via-',
  'to-',
]

const PAGE_VISUAL_EXACT = new Set([
  'uppercase',
  'lowercase',
  'capitalize',
  'normal-case',
  'italic',
  'not-italic',
  'underline',
  'overline',
  'line-through',
  'no-underline',
  'antialiased',
  'subpixel-antialiased',
])

const EXEMPT_LAYOUT_CONTAINERS = new Set([
  'CardContent',
  'DialogBody',
  'TabsContent',
  'ErrorBoundary',
])

function findTopLevelColon(value) {
  let bracketDepth = 0
  let parenDepth = 0
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (ch === '[') bracketDepth++
    else if (ch === ']' && bracketDepth > 0) bracketDepth--
    else if (ch === '(') parenDepth++
    else if (ch === ')' && parenDepth > 0) parenDepth--
    else if (ch === ':' && bracketDepth === 0 && parenDepth === 0) return i
  }
  return -1
}

function stripVariants(token) {
  let current = token.trim()
  while (true) {
    const idx = findTopLevelColon(current)
    if (idx === -1) break
    current = current.slice(idx + 1)
  }
  if (current.startsWith('!')) current = current.slice(1)
  if (current.endsWith('!')) current = current.slice(0, -1)
  return current
}

const ARBITRARY_RESTYLE_PROPERTY_RE =
  /^\[(?:background(?:-[a-z-]+)?|color|border(?:-[a-z-]+)?|outline(?:-[a-z-]+)?|box-shadow|padding(?:-[a-z-]+)?|font(?:-[a-z-]+)?|line-height|letter-spacing):/

function isRestyleClass(token) {
  const base = stripVariants(token)
  if (!base || ALLOWED_LAYOUT_CLASSES.has(base)) return false
  if (ARBITRARY_RESTYLE_PROPERTY_RE.test(base)) return true
  return RESTYLE_PREFIXES.some((prefix) =>
    prefix.endsWith('-')
      ? base.startsWith(prefix)
      : base === prefix || base.startsWith(`${prefix}-`),
  )
}

function isPageVisualClass(token) {
  const base = stripVariants(token)
  if (!base || ALLOWED_LAYOUT_CLASSES.has(base)) return false
  if (PAGE_VISUAL_EXACT.has(base)) return true
  if (ARBITRARY_RESTYLE_PROPERTY_RE.test(base)) return true
  return PAGE_VISUAL_PREFIXES.some((prefix) =>
    prefix.endsWith('-')
      ? base.startsWith(prefix)
      : base === prefix || base.startsWith(`${prefix}-`),
  )
}

function findCssModuleReference(node, cssModuleImports) {
  if (!node || cssModuleImports.size === 0) return null
  if (node.type === 'JSXExpressionContainer') {
    return findCssModuleReference(node.expression, cssModuleImports)
  }
  if (
    node.type === 'MemberExpression' &&
    node.object?.type === 'Identifier' &&
    cssModuleImports.has(node.object.name)
  ) {
    const prop =
      !node.computed && node.property?.type === 'Identifier' ? `.${node.property.name}` : '[...]'
    return `${node.object.name}${prop}`
  }
  if (node.type === 'Identifier' && cssModuleImports.has(node.name)) {
    return node.name
  }
  if (node.type === 'TemplateLiteral') {
    for (const expr of node.expressions) {
      const hit = findCssModuleReference(expr, cssModuleImports)
      if (hit) return hit
    }
  }
  if (node.type === 'CallExpression') {
    for (const arg of node.arguments) {
      const hit = findCssModuleReference(arg, cssModuleImports)
      if (hit) return hit
    }
  }
  if (node.type === 'ConditionalExpression') {
    return (
      findCssModuleReference(node.consequent, cssModuleImports) ??
      findCssModuleReference(node.alternate, cssModuleImports)
    )
  }
  if (node.type === 'LogicalExpression') {
    return (
      findCssModuleReference(node.left, cssModuleImports) ??
      findCssModuleReference(node.right, cssModuleImports)
    )
  }
  if (node.type === 'ArrayExpression') {
    for (const el of node.elements) {
      const hit = findCssModuleReference(el, cssModuleImports)
      if (hit) return hit
    }
  }
  if (node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression') {
    return findCssModuleReference(node.body, cssModuleImports)
  }
  if (node.type === 'ReturnStatement') {
    return findCssModuleReference(node.argument, cssModuleImports)
  }
  if (node.type === 'BlockStatement') {
    for (const stmt of node.body) {
      const hit = findCssModuleReference(stmt, cssModuleImports)
      if (hit) return hit
    }
  }
  return null
}

function extractReturnedStrings(stmt) {
  if (!stmt) return []
  if (stmt.type === 'ReturnStatement') {
    return extractStaticStrings(stmt.argument)
  }
  if (stmt.type === 'BlockStatement') {
    return stmt.body.flatMap((child) => extractReturnedStrings(child))
  }
  if (stmt.type === 'IfStatement') {
    return [...extractReturnedStrings(stmt.consequent), ...extractReturnedStrings(stmt.alternate)]
  }
  if (stmt.type === 'SwitchStatement') {
    return stmt.cases.flatMap((switchCase) =>
      switchCase.consequent.flatMap((child) => extractReturnedStrings(child)),
    )
  }
  return []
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
    return [...extractStaticStrings(node.left), ...extractStaticStrings(node.right)]
  }
  if (node.type === 'ArrayExpression') {
    return node.elements.flatMap((el) => extractStaticStrings(el))
  }
  if (node.type === 'ObjectExpression') {
    return node.properties.flatMap((prop) => {
      if (prop.type !== 'Property' || prop.computed) return []
      if (prop.key?.type === 'Literal' && typeof prop.key.value === 'string') {
        return [prop.key.value]
      }
      if (prop.key?.type === 'Identifier') {
        return [prop.key.name]
      }
      return []
    })
  }
  if (node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression') {
    return extractStaticStrings(node.body)
  }
  if (node.type === 'BlockStatement') {
    return extractReturnedStrings(node)
  }
  return []
}

function findPageVisualClass(node) {
  for (const str of extractStaticStrings(node)) {
    for (const token of str.split(/\s+/)) {
      if (isPageVisualClass(token)) return token
    }
  }
  return null
}

const plugin = {
  meta: {
    name: 'ds',
  },
  rules: {
    'tailwind-layout-only': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Page-level Tailwind is for layout only; move color, typography, borders, radius, shadow, and motion into a co-located *.module.css.',
        },
        messages: {
          visualUtility:
            "Tailwind '{{className}}' is a visual utility. Keep page Tailwind for layout (flex/grid/gap/margin/padding/sizing) and move visual styling into a co-located *.module.css or a UI primitive variant.",
        },
      },
      create(context) {
        function check(node, valueNode) {
          const token = findPageVisualClass(valueNode)
          if (token) {
            context.report({ node, messageId: 'visualUtility', data: { className: token } })
          }
        }

        return {
          JSXAttribute(node) {
            if (node.name?.name !== 'className') return
            check(node, node.value)
          },
          Property(node) {
            if (node.computed) return
            const keyName =
              node.key?.type === 'Identifier'
                ? node.key.name
                : node.key?.type === 'Literal' && typeof node.key.value === 'string'
                  ? node.key.value
                  : null
            if (keyName !== 'className') return
            check(node, node.value)
          },
        }
      },
    },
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
          noRestyleVariant:
            "Do not restyle UI variant helper {{helper}}() with '{{className}}'. Keep external className for layout only, or add a formal variant in src/components/ui.",
          noInlineStyle:
            'Do not pass inline style to UI primitive <{{component}}>. Keep visual styling inside src/components/ui or semantic tokens in src/styles.css.',
        },
      },
      create(context) {
        const filename = context.filename ?? ''
        if (filename.replaceAll('\\', '/').includes('/src/components/ui/')) {
          return {}
        }

        const uiComponents = new Map()
        const uiVariantHelpers = new Map()
        const cssModuleImports = new Set()

        return {
          ImportDeclaration(node) {
            const source = node.source?.value
            if (typeof source !== 'string') return

            if (source.endsWith('.module.css')) {
              for (const spec of node.specifiers) {
                if (spec.local?.name) cssModuleImports.add(spec.local.name)
              }
              return
            }

            if (source !== '#/components/ui' && !source.startsWith('#/components/ui/')) return

            for (const spec of node.specifiers) {
              if (spec.type !== 'ImportSpecifier') continue
              const importedName = spec.imported?.name
              const localName = spec.local?.name
              if (!importedName || !localName) continue
              if (/^[A-Z]/.test(importedName) && !EXEMPT_LAYOUT_CONTAINERS.has(importedName)) {
                uiComponents.set(localName, importedName)
              } else if (/^[a-z][A-Za-z0-9]*Variants$/.test(importedName)) {
                uiVariantHelpers.set(localName, importedName)
              }
            }
          },
          JSXOpeningElement(node) {
            if (node.name?.type !== 'JSXIdentifier') return
            const localName = node.name.name
            const componentName = uiComponents.get(localName)
            if (!componentName) return

            for (const attr of node.attributes) {
              if (attr.type !== 'JSXAttribute') continue
              if (attr.name?.name === 'style') {
                context.report({
                  node: attr,
                  messageId: 'noInlineStyle',
                  data: { component: componentName },
                })
                return
              }
              if (attr.name?.name !== 'className') continue
              const cssModuleRef = findCssModuleReference(attr.value, cssModuleImports)
              if (cssModuleRef) {
                context.report({
                  node: attr,
                  messageId: 'noRestyle',
                  data: {
                    component: componentName,
                    className: cssModuleRef,
                  },
                })
                return
              }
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
          CallExpression(node) {
            if (node.callee?.type !== 'Identifier') return
            const helperName = uiVariantHelpers.get(node.callee.name)
            if (!helperName) return

            for (const arg of node.arguments) {
              if (arg?.type !== 'ObjectExpression') continue
              for (const prop of arg.properties) {
                if (prop.type !== 'Property' || prop.computed) continue
                const keyName =
                  prop.key?.type === 'Identifier'
                    ? prop.key.name
                    : prop.key?.type === 'Literal' && typeof prop.key.value === 'string'
                      ? prop.key.value
                      : null
                if (keyName !== 'className' && keyName !== 'class') continue

                const cssModuleRef = findCssModuleReference(prop.value, cssModuleImports)
                if (cssModuleRef) {
                  context.report({
                    node: prop,
                    messageId: 'noRestyleVariant',
                    data: {
                      helper: helperName,
                      className: cssModuleRef,
                    },
                  })
                  return
                }

                const rawStrings = extractStaticStrings(prop.value)
                for (const str of rawStrings) {
                  for (const token of str.split(/\s+/)) {
                    if (isRestyleClass(token)) {
                      context.report({
                        node: prop,
                        messageId: 'noRestyleVariant',
                        data: {
                          helper: helperName,
                          className: token,
                        },
                      })
                      return
                    }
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
