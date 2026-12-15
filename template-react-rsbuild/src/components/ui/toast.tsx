import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import type { ReactNode } from 'react'

import { buttonVariants } from './button'

import styles from './toast.module.css'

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

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()

  return (
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport data-slot="toast-viewport" className={styles.viewport}>
        {toasts.map((item) => (
          <ToastPrimitive.Root
            key={item.id}
            toast={item}
            data-slot="toast"
            swipeDirection={['right', 'down']}
            className={styles.root}
          >
            <ToastPrimitive.Content className={styles.content}>
              <span aria-hidden="true" data-tone={item.type ?? 'default'} className={styles.dot} />
              <div className={styles.body}>
                {item.title && (
                  <ToastPrimitive.Title className={styles.title}>{item.title}</ToastPrimitive.Title>
                )}
                {item.description && (
                  <ToastPrimitive.Description className={styles.description}>
                    {item.description}
                  </ToastPrimitive.Description>
                )}
                {item.actionProps && (
                  <div className={styles.actionWrap}>
                    <ToastPrimitive.Action
                      className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    />
                  </div>
                )}
              </div>
              <ToastPrimitive.Close aria-label="Dismiss notification" className={styles.close}>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className={styles.closeIcon}
                  aria-hidden="true"
                >
                  <path
                    d="M4 4l8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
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
