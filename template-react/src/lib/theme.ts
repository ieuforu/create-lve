export type ColorScheme = 'light' | 'dark'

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
  return parseColorScheme(
    document.querySelector('meta[name="color-scheme"]')?.getAttribute('content'),
  )
}

export function applySchemeMeta(scheme: ColorScheme | null) {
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
  return () => window.removeEventListener('storage', onStorage)
}

export function toggleColorScheme() {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const systemScheme: ColorScheme = systemDark ? 'dark' : 'light'
  const currentRendered = getRenderedScheme() ?? getStoredScheme() ?? systemScheme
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
