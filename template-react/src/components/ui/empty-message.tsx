import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'
import { typography } from './typography'

export interface EmptyMessageProps {
  title?: string
  description?: string
  /** Decorative. Put interactive elements in actions. */
  icon?: ReactNode
  actions?: ReactNode
  className?: string
}

export function EmptyMessage({ title, description, icon, actions, className }: EmptyMessageProps) {
  return (
    <div
      data-slot="empty-message"
      className={cn(
        'flex min-w-0 flex-col items-center justify-center py-6 text-center text-balance wrap-anywhere text-foreground',
        className,
      )}
    >
      {icon ? (
        <div
          data-slot="empty-message-icon"
          aria-hidden="true"
          className="mb-3 grid size-10 shrink-0 place-items-center rounded-lg bg-soft text-muted-foreground"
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
            title && 'mt-1',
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
