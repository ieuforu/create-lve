import { afterEach, beforeEach, describe, expect, it, rs } from '@rstest/core'

import { applySchemeMeta, getStoredScheme, toggleColorScheme } from '#/lib/theme'

const originalMatchMedia = window.matchMedia

beforeEach(() => {
  document.head.innerHTML = '<meta name="color-scheme" content="light dark">'
  localStorage.clear()
})

afterEach(() => {
  document.head.innerHTML = ''
  localStorage.clear()
  window.matchMedia = originalMatchMedia
})

describe('theme utilities', () => {
  it('updates and resets the color-scheme meta tag via applySchemeMeta', () => {
    applySchemeMeta('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark',
    )

    applySchemeMeta(null)
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light dark',
    )
  })

  it('toggles color scheme against system preference and clears storage when matching system', () => {
    window.matchMedia = rs.fn<typeof window.matchMedia>().mockImplementation(
      (query) =>
        ({
          matches: false,
          media: query,
        }) as unknown as MediaQueryList,
    )

    expect(getStoredScheme()).toBeNull()

    toggleColorScheme()
    expect(getStoredScheme()).toBe('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark',
    )

    toggleColorScheme()
    expect(getStoredScheme()).toBeNull()
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light dark',
    )
  })
})
