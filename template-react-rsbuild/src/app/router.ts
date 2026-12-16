import { createBrowserRouter } from 'react-router'

import { routes } from './routes'

export const router = createBrowserRouter(routes, {
  // Matches Rsbuild `server.base`, so sub-path deploys only need one setting.
  basename: import.meta.env.BASE_URL,
})

// Editing route modules rebuilds the router during HMR; release the old instance.
import.meta.webpackHot?.dispose(() => router.dispose())
