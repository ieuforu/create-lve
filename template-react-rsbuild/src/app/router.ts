import { createElement } from 'react'
import { createBrowserRouter, Link } from 'react-router'

import { NotFoundPage, RootLayout, RouteErrorFallback } from './RootLayout'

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
          return {
            Component: () =>
              createElement(HomePage, {
                renderMintLink: ({ className, children }) =>
                  createElement(Link, { to: '/mint', className }, children),
              }),
          }
        },
      },
      {
        path: 'mint',
        async lazy() {
          const { MintShowcase } = await import('#/features/mint/MintShowcase')
          return {
            Component: () =>
              createElement(MintShowcase, {
                renderHomeLink: ({ className, children }) =>
                  createElement(Link, { to: '/', className }, children),
              }),
          }
        },
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
])
