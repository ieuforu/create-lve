export type ClassValue = string | false | null | undefined

/** Join truthy class names into a single space-delimited string. */
export function cx(...values: ClassValue[]): string {
  let out = ''
  for (const value of values) {
    if (!value) continue
    out = out ? `${out} ${value}` : value
  }
  return out
}

/** Combine static base classes with a Base UI string or state-callback `className`. */
export function composeClassName<State>(
  base: ClassValue | readonly ClassValue[],
  className?: string | ((state: State) => string | undefined),
): string | ((state: State) => string) {
  const baseClass = typeof base === 'string' || !base ? base || '' : cx(...base)
  if (typeof className === 'function') {
    return (state: State) => cx(baseClass, className(state))
  }
  return cx(baseClass, className)
}
