import { useSyncExternalStore } from 'react'

import { darkQuery, getDocumentTheme } from './theme'

function subscribe(notify: () => void) {
  const media = window.matchMedia(darkQuery)
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  media.addEventListener('change', notify)
  return () => {
    observer.disconnect()
    media.removeEventListener('change', notify)
  }
}

export function useDocumentTheme() {
  return useSyncExternalStore(subscribe, getDocumentTheme)
}
