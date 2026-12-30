import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'
import { Icon } from './icon'
import { typography } from './typography'

const tones = {
  neutral: 'text-foreground data-[variant=soft]:bg-soft',
  info: 'text-brand-text data-[variant=soft]:bg-brand-soft',
  warning: 'text-warning data-[variant=soft]:bg-warning-soft',
  success: 'text-success data-[variant=soft]:bg-success-soft',
  danger: 'text-destructive data-[variant=soft]:bg-destructive-soft',
}

export interface AlertProps extends Omit<ComponentProps<'div'>, 'title'> {
  tone?: keyof typeof tones
  variant?: 'soft' | 'outline'
  title?: ReactNode
  /** Pass false to omit the indicator and reclaim its space. */
  indicator?: ReactNode
  actions?: ReactNode
  /** Auto reserves two thirds of the row for the message before wrapping actions. */
  actionsPlacement?: 'auto' | 'end' | 'bottom'
}

export function Alert({
  tone = 'info',
  variant = 'soft',
  role = 'note',
  title,
  children,
  indicator,
  actions,
  actionsPlacement = 'auto',
  className,
  ...props
}: AlertProps) {
  return (
    <div
      {...props}
      role={role}
      data-slot="alert"
      data-tone={tone}
      data-variant={variant}
      data-actions-placement={actionsPlacement}
      className={cn(
        'min-w-0 rounded-lg p-3 inset-ring wrap-anywhere forced-colors:border',
        tones[tone],
        variant === 'soft' ? 'inset-ring-current/10' : 'inset-ring-current/25',
        className,
      )}
    >
      {/* Hang the icon in the start gutter so wrapped actions stay flush with the text. */}
      <div
        className={cn(
          'flex items-center gap-3',
          indicator !== false && 'ms-6.5',
          actionsPlacement !== 'end' && 'flex-wrap',
        )}
      >
        <div
          data-slot="alert-message"
          className={cn(
            'flex min-w-0 grow items-start gap-2',
            actionsPlacement === 'auto' && 'basis-[max(66.667%,12rem)]',
            actionsPlacement === 'bottom' && 'basis-full',
          )}
        >
          {indicator !== false && (
            <div
              data-slot="alert-indicator"
              className="-ms-6.5 flex h-5 w-4.5 shrink-0 items-center justify-center"
            >
              {indicator ?? <Icon name={tone === 'neutral' ? 'info' : tone} className="size-4.5" />}
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-0.5">
            <div
              data-slot="alert-title"
              className={cn(typography.label, 'font-semibold empty:hidden')}
            >
              {title}
            </div>
            <div
              data-slot="alert-description"
              className={cn(typography.description, 'text-foreground/80 empty:hidden')}
            >
              {children}
            </div>
          </div>
        </div>
        {actions && (
          <div
            data-slot="alert-actions"
            className={cn(
              'flex min-w-0 max-w-full flex-wrap items-center gap-2 text-foreground',
              actionsPlacement === 'end' && 'max-w-1/2 shrink-0',
            )}
          >
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
