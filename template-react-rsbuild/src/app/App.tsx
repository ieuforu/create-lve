import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'

import { Toaster } from '#/components/ui/toast'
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
      <Toaster />
    </QueryClientProvider>
  )
}
