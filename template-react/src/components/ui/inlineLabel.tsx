import { Children, type ReactNode } from 'react'

// Keep adjacent text (e.g. a label and count) together as one flex item.
// An element sibling lets CSS distinguish a leading icon from a trailing one.
export function inlineLabel(children: ReactNode) {
  if (!Array.isArray(children)) return children
  const parts: ReactNode[] = []
  for (const child of Children.toArray(children)) {
    const last = parts.at(-1)
    if (typeof child === 'string' || typeof child === 'number') {
      if (typeof last === 'string') parts[parts.length - 1] = last + child
      else parts.push(String(child))
    } else parts.push(child)
  }
  return Children.map(parts, (part) =>
    typeof part === 'string' && part.trim() ? <span>{part}</span> : part,
  )
}
