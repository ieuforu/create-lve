import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'
import { typography } from './typography'

export interface EmptyMessageProps {
  title?: string
  tone?: 'neutral' | 'warning' | 'danger'
  iconSize?: 'sm' | 'md'
  /** Use absolute only inside a positioned, otherwise empty container. */
  fill?: 'none' | 'static' | 'absolute'
  description?: string
  /** Decorative. Put interactive elements in actions. */
  icon?: ReactNode
  actions?: ReactNode
  className?: string
}

export function EmptyMessage({
  title,
  description,
  icon,
  actions,
  className,
  tone = 'neutral',
  iconSize = 'md',
  fill = 'none',
}: EmptyMessageProps) {
  return (
    <div
      data-slot="empty-message"
      data-tone={tone}
      className={cn(
        'flex min-w-0 flex-col items-center justify-center py-6 text-center text-balance wrap-anywhere text-foreground',
        fill === 'static' && 'size-full',
        fill === 'absolute' && 'absolute inset-0 overflow-auto',
        tone === 'warning' && 'text-warning',
        tone === 'danger' && 'text-destructive',
        className,
      )}
    >
      {icon ? (
        <div
          data-slot="empty-message-icon"
          aria-hidden="true"
          className={cn(
            'mb-3 grid shrink-0 place-items-center rounded-md',
            iconSize === 'sm'
              ? 'size-8 [&>svg:not([data-no-autosize])]:size-5'
              : 'size-10 [&>svg:not([data-no-autosize])]:size-6',
            tone === 'neutral' && 'bg-soft text-muted-foreground',
            tone === 'warning' && 'bg-warning-soft',
            tone === 'danger' && 'bg-destructive-soft',
          )}
        >
          {icon}
        </div>
      ) : null}
      {title && (
        <strong dir="auto" className={cn(typography.subtitle, 'max-w-full')}>
          {title}
        </strong>
      )}
      {description && (
        <p
          dir="auto"
          className={cn(
            typography.description,
            'm-0 max-w-[min(100%,40ch)] text-balance text-muted-foreground',
            title && 'mt-1.5',
          )}
        >
          {description}
        </p>
      )}
      {actions ? (
        <div
          data-slot="empty-message-actions"
          className="mt-4 flex max-w-full flex-wrap items-center justify-center gap-2"
        >
          {actions}
        </div>
      ) : null}
    </div>
  )
}
