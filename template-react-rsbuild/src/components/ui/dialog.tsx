import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import overlayStyles from './overlay.module.css'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

const dialogPopupVariants = cva(
  'fixed top-1/2 left-1/2 z-50 flex max-h-[min(85svh,44rem)] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-overlay outline-none',
  {
    variants: {
      size: {
        sm: 'max-w-sm',
        default: 'max-w-md',
        lg: 'max-w-lg',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
)

export interface DialogContentProps
  extends DialogPrimitive.Popup.Props, VariantProps<typeof dialogPopupVariants> {
  showCloseButton?: boolean
}

export function DialogContent({
  className,
  size = 'default',
  showCloseButton = true,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        className={cn('fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]', overlayStyles.backdrop)}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={
          typeof className === 'function'
            ? (state) => cn(dialogPopupVariants({ size }), overlayStyles.dialog, className(state))
            : cn(dialogPopupVariants({ size }), overlayStyles.dialog, className)
        }
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label="Close"
            className="absolute top-3.5 right-3.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-1 px-5 pt-5 pr-12 pb-4', className)}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  const baseClass = 'text-base leading-snug font-semibold tracking-[-0.015em]'
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  const baseClass = 'text-[13px] leading-relaxed text-pretty text-muted-foreground'
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-body"
      className={cn('overflow-y-auto px-5 pb-5', className)}
      {...props}
    />
  )
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/35 px-5 py-3',
        className,
      )}
      {...props}
    />
  )
}
