import type { ClassValue } from 'cn'

import { cn } from '#/lib/utils'

export type BaseUIClassName<State> = string | ((state: State) => string | undefined) | undefined

export function mergeClassName<State>(
  className: BaseUIClassName<State>,
  ...baseClasses: ClassValue[]
): string | ((state: State) => string) {
  if (typeof className === 'function') {
    return (state) => cn(...baseClasses, className(state))
  }
  return cn(...baseClasses, className)
}
