import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { useCallback, useRef, type ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import { usePopupFocus } from './popupFocus'
import { usePortalScope } from './theme-scope'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'
import { typography } from './typography'

export function Popover<Payload = unknown>({
  onOpenChange,
  ...props
}: PopoverPrimitive.Root.Props<Payload>) {
  const handleOpenChange = usePopupFocus(onOpenChange)
  return <PopoverPrimitive.Root {...props} onOpenChange={handleOpenChange} />
}

export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverClose = PopoverPrimitive.Close

export interface PopoverContentProps extends PopoverPrimitive.Popup.Props {
  side?: PopoverPrimitive.Positioner.Props['side']
  align?: PopoverPrimitive.Positioner.Props['align']
  sideOffset?: PopoverPrimitive.Positioner.Props['sideOffset']
  positionerProps?: Omit<
    PopoverPrimitive.Positioner.Props,
    'children' | 'side' | 'align' | 'sideOffset'
  >
}

export function PopoverContent({
  className,
  ref,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  positionerProps,
  children,
  ...props
}: PopoverContentProps) {
  // Start on the panel so Enter never lands on its first action unexpectedly.
  const panel = useRef<HTMLDivElement | null>(null)
  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      panel.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
    },
    [ref],
  )
  const baseClass =
    'max-h-(--available-height) w-[18.75rem] max-w-(--available-width) overflow-y-auto overscroll-contain scroll-py-2 rounded-lg wrap-anywhere forced-colors:border bg-popover p-4 text-popover-foreground shadow-overlay outline-none'

  return (
    <PopoverPrimitive.Portal {...usePortalScope()}>
      <PopoverPrimitive.Positioner
        collisionPadding={8}
        side={side}
        align={align}
        sideOffset={sideOffset}
        {...positionerProps}
        className={mergeClassName(positionerProps?.className, 'z-(--layer-overlay) outline-none')}
      >
        <PopoverPrimitive.Popup
          ref={attach}
          initialFocus={panel}
          data-slot="popover-content"
          className={mergeClassName(className, baseClass, overlayStyles.popup)}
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
      className={cn('mb-3 flex flex-col gap-1', className)}
      {...props}
    />
  )
}

export function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  const baseClass = typography.subtitle
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  const baseClass = cn(typography.description, 'text-muted-foreground')
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}
