import { lazy, Suspense } from 'react'
import { ErrorBoundary } from '#/components/ui/ErrorBoundary'
import { typography } from '#/components/ui/typography'
import { cn } from '#/lib/utils'

const Content = lazy(() => import('./markdown-content'))

export interface MarkdownProps {
  children: string
  breakNewLines?: boolean
  copyableCodeBlocks?: boolean
}

export function Markdown(props: MarkdownProps) {
  const fallback = <div className="whitespace-pre-wrap">{props.children}</div>
  return (
    <div
      data-slot="markdown"
      className={cn(typography.body, 'min-w-0 max-w-full wrap-anywhere text-foreground')}
    >
      <ErrorBoundary resetKey={props.children} fallback={() => fallback}>
        <Suspense fallback={fallback}>
          <Content {...props} />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
