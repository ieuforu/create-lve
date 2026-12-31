import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  applySchemeMeta,
  getStoredScheme,
  getDocumentTheme,
  setTheme,
  subscribeColorSchemeSync,
  toggleColorScheme,
} from '#/lib/theme'

const originalMatchMedia = window.matchMedia

beforeEach(() => {
  document.head.innerHTML = '<meta name="color-scheme" content="light dark">'
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-theme')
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

  it('keeps an explicit selection even when the system initially matches', () => {
    let dark = true
    window.matchMedia = vi.fn(() => ({ matches: dark }) as MediaQueryList)
    setTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(getStoredScheme()).toBe('dark')
    dark = false
    expect(getDocumentTheme()).toBe('dark')
    setTheme('system')
    expect(document.documentElement.dataset.theme).toBeUndefined()
    expect(getStoredScheme()).toBeNull()
    expect(getDocumentTheme()).toBe('light')
  })

  it('toggles color scheme against system preference and clears storage when matching system', () => {
    window.matchMedia = vi.fn(
      (query: string) =>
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

  it('toggles back and forth when localStorage is unavailable', () => {
    window.matchMedia = vi.fn(
      (query: string) =>
        ({
          matches: false,
          media: query,
        }) as unknown as MediaQueryList,
    )

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })

    toggleColorScheme()
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark',
    )

    toggleColorScheme()
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light dark',
    )
  })

  it('syncs meta tag on cross-tab storage events until unsubscribed', () => {
    localStorage.setItem('color-scheme', 'light')
    const unsubscribe = subscribeColorSchemeSync()
    expect(document.documentElement.dataset.theme).toBe('light')

    localStorage.setItem('color-scheme', 'dark')
    window.dispatchEvent(new StorageEvent('storage', { key: 'color-scheme' }))
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark',
    )

    unsubscribe()
    localStorage.removeItem('color-scheme')
    window.dispatchEvent(new StorageEvent('storage', { key: 'color-scheme' }))
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark',
    )
  })
})
