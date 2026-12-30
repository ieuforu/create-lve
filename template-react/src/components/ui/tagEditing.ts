export type TagValues = {
  value: readonly string[]
  onValueChange: (tags: string[]) => void
  disabled?: boolean
  maxTags?: number
  /** Preserve typed spaces in multiword tags. Pasted phrases always keep their spaces. */
  allowSpaces?: boolean
}

const separator = /[,，;；、\r\n\t]/

// Keep duplicate text out of selectors. A single paste can repeat several tags.
function flagDuplicates(input: HTMLInputElement, duplicates: Set<string>) {
  const root = input.closest('[data-tag-input]')
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const frames = reduce
    ? { opacity: [1, 0.65, 1] }
    : { transform: [0, -3, 3, -2, 0].map((x) => `translateX(${x}px)`) }
  root?.querySelectorAll<HTMLElement>('[data-tag]').forEach((chip) => {
    if (chip.dataset.tag && duplicates.has(chip.dataset.tag))
      chip.animate?.(frames, { duration: 360, easing: 'ease-out' })
  })
}

export function commitTags(props: TagValues, input: HTMLInputElement, text = input.value) {
  if (props.disabled || !text) return
  const tags = new Set(props.value)
  const initial = tags.size
  const overflow = new Set<string>()
  const duplicates = new Set<string>()
  for (const part of text.split(separator)) {
    const tag = part.trim()
    if (!tag) continue
    if (tags.has(tag)) {
      duplicates.add(tag)
      continue
    }
    if (props.maxTags !== undefined && tags.size >= props.maxTags) overflow.add(tag)
    else tags.add(tag)
  }
  if (duplicates.size) flagDuplicates(input, duplicates)
  // Keep any excess in the editable draft so a long paste never loses data.
  input.value = [...overflow].join(', ')
  if (tags.size !== initial) props.onValueChange([...tags])
}

export function pasteTags(props: TagValues, input: HTMLInputElement, text: string) {
  if (props.disabled || !separator.test(text)) return false
  const { value, selectionStart, selectionEnd } = input
  commitTags(
    props,
    input,
    value.slice(0, selectionStart ?? 0) + text + value.slice(selectionEnd ?? value.length),
  )
  return true
}

// The textbox is the only tab stop. Directional keys move real focus to the
// remove buttons so screen readers announce the exact tag before deletion.
export function tagKey(
  props: TagValues,
  input: HTMLInputElement,
  target: EventTarget | null,
  key: string,
) {
  if (props.disabled) return false
  if (target === input) {
    if (key === 'Tab' && input.value.trim()) {
      commitTags(props, input)
      // An overflow draft must not trap keyboard focus in a full field.
      return !input.value
    }
    if (
      separator.test(key) ||
      (!props.allowSpaces && key === ' ') ||
      (key === 'Enter' && input.value !== '')
    ) {
      commitTags(props, input)
      return true
    }
    if (input.selectionStart !== 0 || input.selectionEnd !== 0) return false
  } else if (target instanceof HTMLButtonElement) {
    if (key === 'Backspace' || key === 'Delete') {
      target.click()
      return true
    }
    // Home and End remain native text-editing commands in the draft.
    if (key === 'Home' || key === 'End') {
      const buttons = input.closest('[data-tag-input]')?.querySelectorAll('button')
      if (!buttons?.length) return false
      buttons[key === 'Home' ? 0 : buttons.length - 1]?.focus()
      return true
    }
    if (key === 'Escape') {
      input.focus()
      return true
    }
  } else return false
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Backspace'].includes(key)) return false
  const rtl = input.matches(':dir(rtl)')
  const previous =
    key === 'Backspace' || key === 'ArrowUp' || key === (rtl ? 'ArrowRight' : 'ArrowLeft')
  if (target === input && !previous) return false
  const buttons = input.closest('[data-tag-input]')?.querySelectorAll('button')
  if (!buttons?.length) return false
  const index =
    target === input ? buttons.length : Array.from(buttons).indexOf(target as HTMLButtonElement)
  const next = previous ? Math.max(0, index - 1) : index + 1
  const destination = buttons[next] ?? input
  destination.focus()
  return true
}
