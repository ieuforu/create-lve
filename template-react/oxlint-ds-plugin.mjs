const RESTYLE_PREFIXES = [
  'bg-',
  'border',
  'rounded',
  'shadow',
  'ring',
  'inset-ring',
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

function isRestyleClass(token) {
  const base = stripVariants(token)
  if (!base || ALLOWED_LAYOUT_CLASSES.has(base)) return false
  return RESTYLE_PREFIXES.some((prefix) =>
    prefix.endsWith('-')
      ? base.startsWith(prefix)
      : base === prefix || base.startsWith(`${prefix}-`),
  )
}

function extractReturnedStrings(stmt, resolveIdentifier, visited) {
  if (!stmt) return []
  if (stmt.type === 'ReturnStatement') {
    return extractStaticStrings(stmt.argument, resolveIdentifier, visited)
  }
  if (stmt.type === 'BlockStatement') {
    return stmt.body.flatMap((child) => extractReturnedStrings(child, resolveIdentifier, visited))
  }
  if (stmt.type === 'IfStatement') {
    return [
      ...extractReturnedStrings(stmt.consequent, resolveIdentifier, visited),
      ...extractReturnedStrings(stmt.alternate, resolveIdentifier, visited),
    ]
  }
  if (stmt.type === 'SwitchStatement') {
    return stmt.cases.flatMap((switchCase) =>
      switchCase.consequent.flatMap((child) =>
        extractReturnedStrings(child, resolveIdentifier, visited),
      ),
    )
  }
  return []
}

function extractStaticStrings(node, resolveIdentifier, visited = new Set()) {
  if (!node) return []
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return [node.value]
  }
  if (node.type === 'TemplateLiteral') {
    return [
      ...node.quasis.map((q) => q.value.cooked ?? ''),
      ...node.expressions.flatMap((expr) => extractStaticStrings(expr, resolveIdentifier, visited)),
    ]
  }
  if (node.type === 'Identifier' && resolveIdentifier) {
    if (visited.has(node.name)) return []
    const expr = resolveIdentifier(node.name)
    if (!expr) return []
    const nextVisited = new Set(visited)
    nextVisited.add(node.name)
    return extractStaticStrings(expr, resolveIdentifier, nextVisited)
  }
  if (
    node.type === 'JSXExpressionContainer' ||
    node.type === 'TSAsExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'ParenthesizedExpression'
  ) {
    return extractStaticStrings(node.expression, resolveIdentifier, visited)
  }
  if (node.type === 'CallExpression') {
    return node.arguments.flatMap((arg) => extractStaticStrings(arg, resolveIdentifier, visited))
  }
  if (node.type === 'ConditionalExpression') {
    return [
      ...extractStaticStrings(node.consequent, resolveIdentifier, visited),
      ...extractStaticStrings(node.alternate, resolveIdentifier, visited),
    ]
  }
  if (node.type === 'LogicalExpression') {
    return [
      ...extractStaticStrings(node.left, resolveIdentifier, visited),
      ...extractStaticStrings(node.right, resolveIdentifier, visited),
    ]
  }
  if (node.type === 'ArrayExpression') {
    return node.elements.flatMap((el) => extractStaticStrings(el, resolveIdentifier, visited))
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
    return extractStaticStrings(node.body, resolveIdentifier, visited)
  }
  if (node.type === 'BlockStatement') {
    return extractReturnedStrings(node, resolveIdentifier, visited)
  }
  return []
}

function collectPatternIdentifiers(pattern, out = []) {
  if (!pattern) return out
  if (pattern.type === 'Identifier') {
    out.push(pattern.name)
  } else if (pattern.type === 'ObjectPattern') {
    for (const prop of pattern.properties) {
      if (prop.type === 'Property') collectPatternIdentifiers(prop.value, out)
      else if (prop.type === 'RestElement') collectPatternIdentifiers(prop.argument, out)
    }
  } else if (pattern.type === 'ArrayPattern') {
    for (const element of pattern.elements) {
      collectPatternIdentifiers(element, out)
    }
  } else if (pattern.type === 'AssignmentPattern') {
    collectPatternIdentifiers(pattern.left, out)
  } else if (pattern.type === 'RestElement') {
    collectPatternIdentifiers(pattern.argument, out)
  }
  return out
}

function createScope() {
  return {
    consts: new Map(),
    components: new Map(),
    helpers: new Map(),
  }
}

function isUiComponentName(name) {
  return /^[A-Z]/.test(name) && !EXEMPT_LAYOUT_CONTAINERS.has(name)
}

function isUiVariantHelperName(name) {
  return /^[a-z][A-Za-z0-9]*Variants$/.test(name)
}

function propertyName(key) {
  if (key?.type === 'Identifier') return key.name
  if (key?.type === 'Literal' && typeof key.value === 'string') return key.value
  return null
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
          noRestyleVariant:
            "Do not restyle UI variant helper {{helper}}() with '{{className}}'. Keep external className for layout only, or add a formal variant in src/components/ui.",
        },
      },
      create(context) {
        const filename = context.filename ?? ''
        if (filename.replaceAll('\\', '/').includes('/src/components/ui/')) {
          return {}
        }

        const uiNamespaces = new Set()
        const scopes = [createScope()]
        const topLevelVarDecls = new Set()

        function currentScope() {
          return scopes[scopes.length - 1]
        }

        function lookup(kind, name) {
          for (let i = scopes.length - 1; i >= 0; i--) {
            const map = scopes[i][kind]
            if (map.has(name)) return map.get(name)
          }
          return null
        }

        function shadowName(scope, name) {
          scope.consts.set(name, null)
          scope.components.set(name, null)
          scope.helpers.set(name, null)
        }

        function resolveComponentExpr(expr) {
          if (expr?.type === 'Identifier') {
            return lookup('components', expr.name)
          }
          if (
            expr?.type === 'MemberExpression' &&
            !expr.computed &&
            expr.object?.type === 'Identifier' &&
            uiNamespaces.has(expr.object.name) &&
            expr.property?.type === 'Identifier'
          ) {
            const prop = expr.property.name
            return isUiComponentName(prop) ? prop : null
          }
          return null
        }

        function resolveVariantHelperExpr(expr) {
          if (expr?.type === 'Identifier') {
            return lookup('helpers', expr.name)
          }
          if (
            expr?.type === 'MemberExpression' &&
            !expr.computed &&
            expr.object?.type === 'Identifier' &&
            uiNamespaces.has(expr.object.name) &&
            expr.property?.type === 'Identifier'
          ) {
            const prop = expr.property.name
            return isUiVariantHelperName(prop) ? prop : null
          }
          return null
        }

        function resolveComponentName(nameNode) {
          if (nameNode?.type === 'JSXIdentifier') {
            return lookup('components', nameNode.name)
          }
          if (
            nameNode?.type === 'JSXMemberExpression' &&
            nameNode.object?.type === 'JSXIdentifier' &&
            uiNamespaces.has(nameNode.object.name) &&
            nameNode.property?.type === 'JSXIdentifier'
          ) {
            const prop = nameNode.property.name
            return isUiComponentName(prop) ? prop : null
          }
          return null
        }

        function registerImport(node) {
          const source = node.source?.value
          if (typeof source !== 'string') return
          if (source !== '#/components/ui' && !source.startsWith('#/components/ui/')) return

          const root = scopes[0]
          for (const spec of node.specifiers) {
            if (spec.type === 'ImportNamespaceSpecifier') {
              if (spec.local?.name) uiNamespaces.add(spec.local.name)
              continue
            }
            if (spec.type !== 'ImportSpecifier') continue
            const importedName = spec.imported?.name
            const localName = spec.local?.name
            if (!importedName || !localName) continue
            if (isUiComponentName(importedName)) {
              root.components.set(localName, importedName)
            } else if (isUiVariantHelperName(importedName)) {
              root.helpers.set(localName, importedName)
            }
          }
        }

        function registerVariableDeclaration(node, scope) {
          for (const decl of node.declarations) {
            for (const name of collectPatternIdentifiers(decl.id)) {
              shadowName(scope, name)
            }
            if (node.kind !== 'const' || !decl.init) continue

            if (
              decl.id?.type === 'ObjectPattern' &&
              decl.init.type === 'Identifier' &&
              uiNamespaces.has(decl.init.name)
            ) {
              for (const prop of decl.id.properties) {
                if (prop.type !== 'Property' || prop.computed) continue
                const keyName = propertyName(prop.key)
                const localName = prop.value?.type === 'Identifier' ? prop.value.name : null
                if (!keyName || !localName) continue
                if (isUiComponentName(keyName)) {
                  scope.components.set(localName, keyName)
                } else if (isUiVariantHelperName(keyName)) {
                  scope.helpers.set(localName, keyName)
                }
              }
              continue
            }

            if (decl.id?.type === 'Identifier') {
              const localName = decl.id.name
              const componentName = resolveComponentExpr(decl.init)
              if (componentName) {
                scope.components.set(localName, componentName)
                continue
              }
              const helperName = resolveVariantHelperExpr(decl.init)
              if (helperName) {
                scope.helpers.set(localName, helperName)
                continue
              }
              scope.consts.set(localName, decl.init)
            }
          }
        }

        function pushFunctionScope(node) {
          const scope = createScope()
          if (node.id?.type === 'Identifier') {
            shadowName(scope, node.id.name)
          }
          for (const param of node.params ?? []) {
            for (const name of collectPatternIdentifiers(param)) {
              shadowName(scope, name)
            }
          }
          scopes.push(scope)
        }

        function popScope() {
          if (scopes.length > 1) scopes.pop()
        }

        const resolveConst = (name) => lookup('consts', name)

        return {
          Program(node) {
            const root = scopes[0]
            for (const stmt of node.body) {
              if (stmt.type === 'ImportDeclaration') {
                registerImport(stmt)
              }
            }
            for (const stmt of node.body) {
              const decl =
                stmt.type === 'VariableDeclaration'
                  ? stmt
                  : stmt.type === 'ExportNamedDeclaration' &&
                      stmt.declaration?.type === 'VariableDeclaration'
                    ? stmt.declaration
                    : null
              if (decl) {
                topLevelVarDecls.add(decl)
                registerVariableDeclaration(decl, root)
              }
            }
          },
          FunctionDeclaration(node) {
            if (node.id?.type === 'Identifier') {
              shadowName(currentScope(), node.id.name)
            }
            pushFunctionScope(node)
          },
          'FunctionDeclaration:exit': popScope,
          FunctionExpression: pushFunctionScope,
          'FunctionExpression:exit': popScope,
          ArrowFunctionExpression: pushFunctionScope,
          'ArrowFunctionExpression:exit': popScope,
          BlockStatement() {
            scopes.push(createScope())
          },
          'BlockStatement:exit': popScope,
          VariableDeclaration(node) {
            if (topLevelVarDecls.has(node)) return
            registerVariableDeclaration(node, currentScope())
          },
          JSXOpeningElement(node) {
            const componentName = resolveComponentName(node.name)
            if (!componentName) return

            for (const attr of node.attributes) {
              if (attr.type !== 'JSXAttribute' || attr.name?.name !== 'className') continue
              const rawStrings = extractStaticStrings(attr.value, resolveConst)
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
            const helperName = resolveVariantHelperExpr(node.callee)
            if (!helperName) return

            for (const arg of node.arguments) {
              if (arg?.type !== 'ObjectExpression') continue
              for (const prop of arg.properties) {
                if (prop.type !== 'Property' || prop.computed) continue
                const keyName = propertyName(prop.key)
                if (keyName !== 'className' && keyName !== 'class') continue

                const rawStrings = extractStaticStrings(prop.value, resolveConst)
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
