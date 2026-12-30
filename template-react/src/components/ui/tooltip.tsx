import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'

import { usePortalScope } from './theme-scope'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'

export function TooltipProvider({ delay = 150, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} {...props} />
}

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export interface TooltipContentProps extends TooltipPrimitive.Popup.Props {
  side?: TooltipPrimitive.Positioner.Props['side']
  sideOffset?: TooltipPrimitive.Positioner.Props['sideOffset']
  positionerProps?: Omit<
    TooltipPrimitive.Positioner.Props,
    'children' | 'side' | 'align' | 'sideOffset'
  >
  align?: TooltipPrimitive.Positioner.Props['align']
}

export function TooltipContent({
  className,
  side = 'top',
  sideOffset = 8,
  positionerProps,
  align,
  children,
  ...props
}: TooltipContentProps) {
  const baseClass =
    'max-w-[min(18.75rem,var(--available-width))] rounded-md wrap-anywhere bg-popover px-2.5 py-1.5 text-(length:--text-compact)/4.5 text-popover-foreground shadow-overlay forced-colors:border'

  return (
    <TooltipPrimitive.Portal {...usePortalScope()}>
      <TooltipPrimitive.Positioner
        collisionPadding={8}
        side={side}
        sideOffset={sideOffset}
        align={align}
        {...positionerProps}
        className={mergeClassName(positionerProps?.className, 'z-(--layer-overlay) outline-none')}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          role="tooltip"
          className={mergeClassName(className, baseClass, overlayStyles.popup)}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
