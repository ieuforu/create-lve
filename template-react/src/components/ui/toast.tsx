import { useDirection } from '@base-ui/react/direction-provider'
import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { CloseIcon, closeButtonClass } from './CloseIcon'
import { buttonVariants } from './button'
import styles from './toast.module.css'
import { typography } from './typography'

export type ToastTone = 'default' | 'success' | 'error'

export interface ToastOptions {
  description?: ReactNode
  timeout?: number
  priority?: 'low' | 'high'
  action?: {
    label: string
    onClick: () => void
  }
}

export const toastManager = ToastPrimitive.createToastManager()

function pushToast(title: ReactNode, tone: ToastTone, options: ToastOptions = {}) {
  return toastManager.add({
    title,
    type: tone,
    description: options.description,
    timeout: options.timeout,
    priority: options.priority ?? (tone === 'error' ? 'high' : 'low'),
    actionProps: options.action
      ? {
          children: options.action.label,
          onClick: options.action.onClick,
        }
      : undefined,
  })
}

export const toast = Object.assign(
  (title: ReactNode, options?: ToastOptions) => pushToast(title, 'default', options),
  {
    success: (title: ReactNode, options?: ToastOptions) => pushToast(title, 'success', options),
    error: (title: ReactNode, options?: ToastOptions) => pushToast(title, 'error', options),
    dismiss: (id?: string) => toastManager.close(id),
  },
)

function ToastDot({ type }: { type?: string }) {
  if (type === 'success') {
    return <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-success" />
  }
  if (type === 'error') {
    return (
      <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-destructive" />
    )
  }
  return (
    <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground" />
  )
}

function ToastList() {
  const direction = useDirection()
  const { toasts } = ToastPrimitive.useToastManager()

  return (
    <ToastPrimitive.Portal {...usePortalScope()}>
      <ToastPrimitive.Viewport data-slot="toast-viewport" className={styles.viewport}>
        {toasts.map((item) => (
          <ToastPrimitive.Root
            key={item.id}
            toast={item}
            data-slot="toast"
            swipeDirection={[direction === 'rtl' ? 'left' : 'right', 'down']}
            className={cn(
              styles.root,
              'rounded-xl forced-colors:border bg-popover p-4 text-popover-foreground shadow-overlay',
            )}
          >
            <ToastPrimitive.Content className="flex items-start gap-3">
              <ToastDot type={item.type} />
              <div className="min-w-0 flex-1 space-y-1 pe-6 wrap-anywhere">
                {item.title != null && item.title !== '' ? (
                  <ToastPrimitive.Title className={cn(typography.label, 'text-foreground')}>
                    {item.title}
                  </ToastPrimitive.Title>
                ) : null}
                {item.description != null && item.description !== '' ? (
                  <ToastPrimitive.Description
                    className={cn(typography.description, 'text-muted-foreground')}
                  >
                    {item.description}
                  </ToastPrimitive.Description>
                ) : null}
                {item.actionProps ? (
                  <div className="pt-2">
                    <ToastPrimitive.Action
                      className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    />
                  </div>
                ) : null}
              </div>
              <ToastPrimitive.Close aria-label="Dismiss notification" className={closeButtonClass}>
                <CloseIcon />
              </ToastPrimitive.Close>
            </ToastPrimitive.Content>
          </ToastPrimitive.Root>
        ))}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  )
}

export function Toaster({ timeout = 4500, limit = 3 }: { timeout?: number; limit?: number }) {
  return (
    <ToastPrimitive.Provider toastManager={toastManager} timeout={timeout} limit={limit}>
      <ToastList />
    </ToastPrimitive.Provider>
  )
}
