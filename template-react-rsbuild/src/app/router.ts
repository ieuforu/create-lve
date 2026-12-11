import { createBrowserRouter } from 'react-router'

import { NotFoundPage, RouteErrorFallback, RootLayout } from './RootLayout'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      {
        index: true,
        async lazy() {
          const { HomePage } = await import('#/features/home/HomePage')
          return { Component: HomePage }
        },
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
])
