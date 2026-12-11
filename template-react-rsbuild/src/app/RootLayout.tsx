import { isRouteErrorResponse, Link, Outlet, ScrollRestoration, useRouteError } from 'react-router'

import { Button } from '#/components/ui/button'

export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

export function RouteErrorFallback() {
  const error = useRouteError()
  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong'
  const message = isRouteErrorResponse(error)
    ? typeof error.data === 'string'
      ? error.data
      : 'The requested page could not be loaded.'
    : error instanceof Error
      ? error.message
      : 'An unexpected error occurred.'

  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button nativeButton={false} render={<Link to="/" />}>
        Back to Home
      </Button>
    </main>
  )
}

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold tracking-tight">404 Not Found</h1>
      <p className="text-sm text-muted-foreground">The page you are looking for does not exist.</p>
      <Button nativeButton={false} render={<Link to="/" />}>
        Back to Home
      </Button>
    </main>
  )
}
