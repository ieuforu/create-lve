import { useCallback, useMemo, useSyncExternalStore } from 'react'

export type Breakpoint = 'xs' | 'phone' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

/** Matches Tailwind's inclusive viewport variants. Use CSS for layout. */
export function useBreakpoint(name: Breakpoint): boolean {
  const query = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return null

    // Keep the original unit so media queries respect the user's default font size.
    const min = getComputedStyle(document.documentElement)
      .getPropertyValue(`--breakpoint-${name}`)
      .trim()
    return min ? window.matchMedia(`(min-width: ${min})`) : null
  }, [name])

  const subscribe = useCallback(
    (notify: () => void) => {
      query?.addEventListener('change', notify)
      return () => query?.removeEventListener('change', notify)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => query?.matches ?? false,
    () => false,
  )
}
