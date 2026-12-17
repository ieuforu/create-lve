import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { useEffect } from 'react'

import { queryClient } from '#/lib/queryClient'
import { subscribeColorSchemeSync } from '#/lib/theme'

import { router } from './router'

export function App() {
  useEffect(() => subscribeColorSchemeSync(), [])

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
