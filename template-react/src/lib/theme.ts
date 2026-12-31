export type ColorScheme = 'light' | 'dark'

export type Theme = ColorScheme | 'system'

export const darkQuery = '(prefers-color-scheme: dark)'
const SCHEME_KEY = 'color-scheme'

function parseColorScheme(value: string | null | undefined): ColorScheme | null {
  return value === 'light' || value === 'dark' ? value : null
}

export function getStoredScheme(): ColorScheme | null {
  try {
    return parseColorScheme(localStorage.getItem(SCHEME_KEY))
  } catch {
    return null
  }
}

export function getRenderedScheme(): ColorScheme | null {
  return parseColorScheme(document.documentElement.dataset.theme)
}

function getSystemScheme(): ColorScheme {
  return window.matchMedia(darkQuery).matches ? 'dark' : 'light'
}

export function getDocumentTheme(): ColorScheme {
  return getRenderedScheme() ?? getSystemScheme()
}

export function applySchemeMeta(scheme: ColorScheme | null) {
  const root = document.documentElement
  if (scheme) root.dataset.theme = scheme
  else root.removeAttribute('data-theme')
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.setAttribute('content', scheme ?? 'light dark')
  }
}

export function subscribeColorSchemeSync(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SCHEME_KEY || event.key === null) {
      applySchemeMeta(getStoredScheme())
    }
  }
  window.addEventListener('storage', onStorage)
  // Another tab may have changed the preference while the entry script was loading.
  const stored = getStoredScheme()
  if (stored !== getRenderedScheme()) applySchemeMeta(stored)
  return () => window.removeEventListener('storage', onStorage)
}

export function setTheme(theme: Theme) {
  try {
    if (theme === 'system') localStorage.removeItem(SCHEME_KEY)
    else localStorage.setItem(SCHEME_KEY, theme)
  } catch {
    // Apply to current document even when storage is blocked.
  }

  applySchemeMeta(theme === 'system' ? null : theme)
}

export function toggleColorScheme() {
  const target = getDocumentTheme() === 'dark' ? 'light' : 'dark'
  setTheme(target === getSystemScheme() ? 'system' : target)
}
