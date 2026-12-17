import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { Link, Outlet, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect, type ReactNode } from 'react'

import { Button, buttonVariants } from '#/components/ui/button'
import { Toaster } from '#/components/ui/toast'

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

  return (
    <SystemPage
      code="500"
      eyebrow="Application error"
      title="Something interrupted the flow."
      copy="The route could not finish its work. Retry it without throwing away the rest of the application."
      detail={import.meta.env.DEV ? errorMessage(error) : undefined}
    >
      <Button type="button" size="lg" onClick={handleRetry}>
        Try again
      </Button>
      <Link to="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
        Back home
      </Link>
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
      <Link to="/" className={buttonVariants({ size: 'lg' })}>
        Back home
      </Link>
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
  code: string
  eyebrow: string
  title: string
  copy: string
  detail?: string
  children: ReactNode
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-background bg-[linear-gradient(to_right,transparent_49.9%,var(--border)_50%,transparent_50.1%)] p-[clamp(1.25rem,4vw,4rem)]">
      <section
        className="w-full max-w-[52rem] border border-t-4 border-border border-t-foreground bg-card shadow-[0.75rem_0.75rem_0_color-mix(in_srgb,var(--foreground)_8%,transparent)] min-[32rem]:shadow-[1.25rem_1.25rem_0_color-mix(in_srgb,var(--foreground)_8%,transparent)]"
        aria-labelledby="system-title"
      >
        <div className="flex justify-between border-b border-border px-5 py-4 text-xs font-bold tracking-[0.13em] text-muted-foreground uppercase">
          <span>{eyebrow}</span>
          <span>{code}</span>
        </div>
        <div className="px-[clamp(1.25rem,6vw,4.5rem)] py-[clamp(2rem,7vw,5.5rem)]">
          <h1
            id="system-title"
            className="m-0 max-w-[10ch] text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.92] font-medium tracking-[-0.07em]"
          >
            {title}
          </h1>
          <p className="mt-8 max-w-[38rem] text-[clamp(1rem,2vw,1.2rem)] leading-[1.65] text-muted-foreground">
            {copy}
          </p>
          {detail ? (
            <pre className="mt-6 overflow-auto border-l-[3px] border-l-destructive bg-muted p-4 font-mono text-[0.8rem] leading-normal whitespace-pre-wrap text-destructive">
              {detail}
            </pre>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2 border-t border-border p-5 [&>*]:flex-[1_1_100%] min-[32rem]:[&>*]:flex-none">
          {children}
        </div>
      </section>
    </main>
  )
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}
