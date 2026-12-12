import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { useEffect } from 'react'

import { queryClient } from '#/lib/queryClient'
import { applySchemeMeta, getStoredScheme } from '#/lib/theme'

import { router } from './router'

export function App() {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'color-scheme' || event.key === null) {
        applySchemeMeta(getStoredScheme())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
