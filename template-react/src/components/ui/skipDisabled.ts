import type { KeyboardEvent } from 'react'

// Base UI allows focus on disabled options. When an arrow crosses a run
// of them, move actual focus once so the next Enter commits the enabled item.
export function skipDisabled(
  event: KeyboardEvent<HTMLDivElement>,
  role: 'option' | 'menuitem',
  loopFocus = false,
) {
  const list = event.currentTarget
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
  const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
  if (!step || !(event.target instanceof HTMLElement)) return
  // In horizontal menus these keys open and close submenus.
  if (role === 'menuitem' && list.getAttribute('aria-orientation') === 'horizontal') return
  // Checkbox and radio items share the same navigation order as actions.
  const selector = role === 'menuitem' ? '[role^="menuitem"]' : '[role="option"]'
  const items = Array.from(list.querySelectorAll<HTMLElement>(selector))
  const index = items.indexOf(event.target)
  if (role === 'menuitem' && event.target.closest('[role=menu]') !== list) return
  if (index === -1) return
  const advance = (i: number) => (loopFocus ? (i + step + items.length) % items.length : i + step)
  let next = advance(index)
  if (!items[next]?.hasAttribute('data-disabled')) return
  event.preventDefault()
  event.stopPropagation()
  do {
    next = advance(next)
    if (next === index) return
  } while (items[next]?.hasAttribute('data-disabled'))
  items[next]?.focus()
}
