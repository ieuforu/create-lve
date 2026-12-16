import type { RouteObject } from 'react-router'

import { HomePage } from '#/features/home/HomePage'

import { AppShellFallback, NotFoundPage, RootLayout, RouteErrorFallback } from './RootLayout'

/**
 * Flat route map. Keep it data-only (no router instance) so tests can mount it
 * with `createMemoryRouter(routes)`.
 *
 * The landing page is imported eagerly so the first paint needs no extra chunk.
 * Add other features as lazy routes so each one loads on demand. Pair a loader
 * with TanStack Query to fetch data in parallel with the chunk:
 *
 * {
 *   path: 'projects/:id',
 *   lazy: {
 *     loader: async () => (await import('#/features/projects/route')).loader,
 *     Component: async () => (await import('#/features/projects/route')).ProjectPage,
 *   },
 * }
 *
 * See "Data loading" in AGENTS.md for the loader pattern.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteErrorFallback,
    HydrateFallback: AppShellFallback,
    children: [
      { index: true, Component: HomePage },
      { path: '*', Component: NotFoundPage },
    ],
  },
]
