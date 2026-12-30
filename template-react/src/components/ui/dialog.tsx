import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { CloseIcon, closeButtonClass } from './CloseIcon'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'
import { typography } from './typography'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

const dialogPopupVariants = cva(
  'fixed top-1/2 left-1/2 z-(--layer-overlay) @container/dialog flex max-h-[min(85svh,44rem)] w-[calc(100%-2rem)] flex-col overflow-y-auto overscroll-contain rounded-2xl wrap-anywhere forced-colors:border bg-popover text-popover-foreground shadow-overlay outline-none',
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
    <DialogPrimitive.Portal {...usePortalScope()}>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        className={cn(
          'fixed inset-0 z-(--layer-overlay) bg-black/35 backdrop-blur-[2px]',
          overlayStyles.backdrop,
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={mergeClassName(className, dialogPopupVariants({ size }), overlayStyles.dialog)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label="Close"
            className={cn(closeButtonClass, 'pointer-coarse:size-11')}
          >
            <CloseIcon />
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
      className={cn(
        'flex flex-col gap-1 ps-5 pt-5 pe-12 pb-4 @max-xs/dialog:ps-4 @max-xs/dialog:pt-4 pointer-coarse:pe-14',
        className,
      )}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  const baseClass = cn(typography.title, 'wrap-anywhere')
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  const baseClass = cn(typography.description, 'text-muted-foreground')
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        'overflow-y-auto px-5 pb-5 @max-xs/dialog:px-4 @max-xs/dialog:pb-4 [@media(max-height:24rem)]:shrink-0',
        className,
      )}
      {...props}
    />
  )
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'flex flex-wrap items-center justify-end gap-2 bg-muted px-5 py-3 @max-xs/dialog:px-4',
        className,
      )}
      {...props}
    />
  )
}
