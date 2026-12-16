export type ColorScheme = 'light' | 'dark'

const SCHEME_KEY = 'color-scheme'

export function getStoredScheme(): ColorScheme | null {
  try {
    const value = localStorage.getItem(SCHEME_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function applySchemeMeta(scheme: ColorScheme | null) {
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.setAttribute('content', scheme ?? 'light dark')
  }
}

export function toggleColorScheme() {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const systemScheme: ColorScheme = systemDark ? 'dark' : 'light'
  const currentRendered = getStoredScheme() ?? systemScheme
  const target: ColorScheme = currentRendered === 'dark' ? 'light' : 'dark'
  const nextStored = target === systemScheme ? null : target

  try {
    if (nextStored) {
      localStorage.setItem(SCHEME_KEY, nextStored)
    } else {
      localStorage.removeItem(SCHEME_KEY)
    }
  } catch {
    // Apply to current document even when storage is blocked.
  }

  applySchemeMeta(nextStored)
}
