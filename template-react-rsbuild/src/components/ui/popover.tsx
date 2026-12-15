import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'

import { composeClassName, cx } from '#/lib/utils'

import overlayStyles from './overlay.module.css'
import styles from './popover.module.css'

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
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={overlayStyles.positioner}
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={composeClassName([styles.popup, overlayStyles.popup], className)}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

export function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="popover-header" className={cx(styles.header, className)} {...props} />
}

export function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={composeClassName(styles.title, className)}
      {...props}
    />
  )
}

export function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={composeClassName(styles.description, className)}
      {...props}
    />
  )
}
