import { describe, expect, it } from '@rstest/core'

import { composeClassName, cx } from './utils'

describe('cx and composeClassName', () => {
  it('joins truthy class names and skips falsy values', () => {
    expect(cx('a', false, null, undefined, '', 'b', 'c')).toBe('a b c')
    expect(cx(false, undefined)).toBe('')
  })

  it('merges static and callback Base UI className props', () => {
    expect(composeClassName(['base', 'variant'], 'mt-2')).toBe('base variant mt-2')

    const resolver = composeClassName<{ open: boolean }>('base', (state) =>
      state.open ? 'open-layout' : undefined,
    )
    expect(typeof resolver).toBe('function')
    if (typeof resolver === 'function') {
      expect(resolver({ open: true })).toBe('base open-layout')
      expect(resolver({ open: false })).toBe('base')
    }
  })
})
