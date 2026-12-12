import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext } from '@tanstack/react-router'

import { AppErrorPage, NotFoundPage, RootShell } from '#/features/system/SystemPages'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootShell,
  errorComponent: AppErrorPage,
  notFoundComponent: NotFoundPage,
})
