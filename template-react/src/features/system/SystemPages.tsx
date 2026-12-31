import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { createLink, Outlet, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect, type ReactNode } from 'react'

import { Button, ButtonLink } from '#/components/ui/button'
import { Card, CardFrame, CardFrameFooter } from '#/components/ui/card'
import { Toaster } from '#/components/ui/toast'
import { typography } from '#/components/ui/typography'
import { isPreloadError } from '#/lib/preloadError'
import { cn } from '#/lib/utils'

const HomeLink = createLink(ButtonLink)

export function RootShell() {
  return (
    <>
      <Outlet />
      <Toaster />
    </>
  )
}

export function AppErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const { reset: resetQueries } = useQueryErrorResetBoundary()

  useEffect(() => {
    resetQueries()
  }, [resetQueries])

  function handleRetry() {
    resetQueries()
    reset()
    void router.invalidate()
  }

  if (isPreloadError(error)) {
    return (
      <SystemPage
        eyebrow="Loading error"
        title="This page couldn’t load."
        copy="Check your connection, then reload to get the latest version. Unsaved changes may be lost."
      >
        <Button type="button" size="lg" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </SystemPage>
    )
  }

  return (
    <SystemPage
      eyebrow="Application error"
      title="Something went wrong."
      copy="Try again without reloading the page, or go back home."
      detail={import.meta.env.DEV ? errorMessage(error) : undefined}
    >
      <Button type="button" size="lg" onClick={handleRetry}>
        Try again
      </Button>
      <HomeLink to="/" variant="outline" size="lg">
        Back home
      </HomeLink>
    </SystemPage>
  )
}

export function NotFoundPage() {
  return (
    <SystemPage
      code="404"
      eyebrow="Page not found"
      title="This route ends here."
      copy="The address does not map to a feature in this application."
    >
      <HomeLink to="/" size="lg">
        Back home
      </HomeLink>
    </SystemPage>
  )
}

function SystemPage({
  code,
  eyebrow,
  title,
  copy,
  detail,
  children,
}: {
  code?: string
  eyebrow: string
  title: string
  copy: string
  detail?: string
  children: ReactNode
}) {
  return (
    <main className="grid min-h-svh place-items-center p-4">
      <CardFrame className="w-full max-w-lg">
        <Card aria-labelledby="system-title">
          <div className="p-5">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{eyebrow}</span>
              {code && <span>{code}</span>}
            </div>
            <h1 id="system-title" className={cn(typography.heading, 'mt-5')}>
              {title}
            </h1>
            <p className={cn(typography.description, 'mt-2 text-muted-foreground')}>{copy}</p>
            {detail ? (
              <pre
                className={cn(
                  typography.code,
                  'mt-4 overflow-auto rounded-md bg-destructive-soft p-3 whitespace-pre-wrap wrap-anywhere text-destructive',
                )}
              >
                {detail}
              </pre>
            ) : null}
          </div>
        </Card>
        <CardFrameFooter className="justify-end">{children}</CardFrameFooter>
      </CardFrame>
    </main>
  )
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}
