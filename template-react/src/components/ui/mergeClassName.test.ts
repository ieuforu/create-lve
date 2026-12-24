import { expect, it } from 'vitest'
import { mergeClassName } from './mergeClassName'

it('preserves the Mint type scale when a caller overrides text color and spacing', () => {
  const classes = mergeClassName(
    'text-muted-foreground px-2',
    'text-(length:--text-body) text-foreground px-4',
  )
  expect(classes).toBe('text-(length:--text-body) text-muted-foreground px-2')
})

it('re-evaluates a Base UI state callback without losing the default class', () => {
  const classes = mergeClassName(
    ({ disabled }: { disabled: boolean }) => (disabled ? 'opacity-45' : undefined),
    'px-3 opacity-100',
  )
  if (typeof classes !== 'function') throw new Error('Expected a state callback')
  expect(classes({ disabled: true })).toBe('px-3 opacity-45')
  expect(classes({ disabled: false })).toBe('px-3 opacity-100')
})
