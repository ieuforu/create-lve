import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import {
  isRouteErrorResponse,
  Link,
  Outlet,
  ScrollRestoration,
  useRevalidator,
  useRouteError,
} from 'react-router'

import { Button, buttonVariants } from '#/components/ui/button'

export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

/** Rendered while lazy routes resolve on first load, instead of a blank document. */
export function AppShellFallback() {
  return <div aria-busy="true" className="min-h-svh bg-background" />
}

function describeError(error: unknown) {
  if (isRouteErrorResponse(error)) {
    return {
      title: `${error.status} ${error.statusText}`,
      detail: typeof error.data === 'string' ? error.data : undefined,
    }
  }
  return {
    title: 'Something went wrong',
    detail: error instanceof Error ? error.message : undefined,
  }
}

export function RouteErrorFallback() {
  const error = useRouteError()
  const revalidator = useRevalidator()
  const { reset: resetQueries } = useQueryErrorResetBoundary()
  const { title, detail } = describeError(error)

  function handleRetry() {
    resetQueries()
    void revalidator.revalidate()
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">
        This page could not finish loading. Try again, or head back home.
      </p>
      {import.meta.env.DEV && detail ? (
        <pre className="max-w-full overflow-x-auto rounded-md border border-border bg-muted p-3 font-mono text-xs leading-normal whitespace-pre-wrap">
          {detail}
        </pre>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={handleRetry} disabled={revalidator.state === 'loading'}>
          Try again
        </Button>
        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
          Back to Home
        </Link>
      </div>
    </main>
  )
}

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold tracking-tight">404 Not Found</h1>
      <p className="text-sm text-muted-foreground">The page you are looking for does not exist.</p>
      <Link to="/" className={buttonVariants()}>
        Back to Home
      </Link>
    </main>
  )
}
