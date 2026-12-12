import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import overlayStyles from './overlay.module.css'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverClose = PopoverPrimitive.Close

export interface PopoverContentProps extends PopoverPrimitive.Popup.Props {
  side?: PopoverPrimitive.Positioner.Props['side']
  align?: PopoverPrimitive.Positioner.Props['align']
  sideOffset?: number
}

export function PopoverContent({
  className,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  children,
  ...props
}: PopoverContentProps) {
  const baseClass =
    'w-80 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-overlay outline-none'

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={
            typeof className === 'function'
              ? (state) => cn(baseClass, overlayStyles.popup, className(state))
              : cn(baseClass, overlayStyles.popup, className)
          }
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

export function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-header"
      className={cn('mb-3 flex flex-col gap-0.5', className)}
      {...props}
    />
  )
}

export function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  const baseClass = 'text-sm leading-snug font-semibold tracking-[-0.015em]'
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  const baseClass = 'text-xs leading-relaxed text-pretty text-muted-foreground'
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}
