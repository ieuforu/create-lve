import { createRouter } from '@tanstack/react-router'
import { queryClient } from '#/lib/queryClient'
import { routeTree } from '#/routeTree.gen'
import { RoutePending } from './RoutePending'

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: RoutePending,
  defaultPendingMs: 200,
  defaultPendingMinMs: 150,
  scrollRestoration: true,
  context: { queryClient },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
