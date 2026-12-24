import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Suspense, type ReactNode } from 'react'
import { ErrorBoundary, type ErrorBoundaryProps } from '#/components/ui/ErrorBoundary'

interface QueryBoundaryProps extends Pick<
  ErrorBoundaryProps,
  'children' | 'fallback' | 'resetKey' | 'onError'
> {
  pending: ReactNode
}

/** Isolate an independently recoverable region. Keep the rest of the page interactive. */
export function QueryBoundary({ pending, children, ...props }: QueryBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary {...props} onReset={reset}>
          <Suspense fallback={pending}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}
