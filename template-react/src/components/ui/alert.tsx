import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'
import { Icon } from './icon'
import styles from './statusTone.module.css'

const icons = {
  neutral: 'info',
  info: 'info',
  warning: 'warning',
  success: 'success',
  danger: 'warning',
} as const

export interface AlertProps extends Omit<ComponentProps<'div'>, 'title'> {
  tone?: keyof typeof icons
  variant?: 'soft' | 'outline'
  title?: ReactNode
  /** Pass false to omit the indicator and reclaim its space. */
  indicator?: ReactNode
  actions?: ReactNode
  /** Auto reserves two thirds of the row for the message before wrapping actions. */
  actionsPlacement?: 'auto' | 'end' | 'bottom'
}

export function Alert({
  tone = 'neutral',
  variant = 'outline',
  role = tone === 'danger' ? 'alert' : 'note',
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
        'w-full min-w-0 rounded-lg p-4 text-sm/5 wrap-anywhere forced-colors:border',
        styles[tone],
        styles[variant],
        className,
      )}
    >
      {/* Hang the icon in the start gutter so wrapped actions stay flush with the text. */}
      <div
        className={cn(
          'flex items-center gap-4',
          indicator !== false && 'ms-8',
          actionsPlacement !== 'end' && 'flex-wrap',
        )}
      >
        <div
          data-slot="alert-message"
          className={cn(
            'flex min-w-0 grow items-center gap-3',
            actionsPlacement === 'auto' && 'basis-[max(66.667%,12rem)]',
            actionsPlacement === 'bottom' && 'basis-full',
          )}
        >
          {indicator !== false && (
            <div
              data-slot="alert-indicator"
              className={cn(
                '-ms-8 flex size-5 shrink-0 items-center justify-center',
                actionsPlacement === 'bottom' && 'self-start',
              )}
            >
              {indicator ?? <Icon name={icons[tone]} size={20} />}
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-0.5">
            <div data-slot="alert-title" className="font-semibold text-pretty empty:hidden">
              {title}
            </div>
            <div data-slot="alert-description" className="text-pretty empty:hidden">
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
