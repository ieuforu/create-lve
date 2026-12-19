import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'

import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'

export function TooltipProvider({ delay = 240, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} {...props} />
}

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export interface TooltipContentProps extends TooltipPrimitive.Popup.Props {
  side?: TooltipPrimitive.Positioner.Props['side']
  sideOffset?: number
  align?: TooltipPrimitive.Positioner.Props['align']
}

export function TooltipContent({
  className,
  side = 'top',
  sideOffset = 8,
  align,
  children,
  ...props
}: TooltipContentProps) {
  const baseClass =
    'max-w-[min(20rem,var(--available-width))] rounded-lg wrap-anywhere bg-primary px-3 py-2 text-(length:--text-compact) leading-snug font-medium text-primary-foreground shadow-control'

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50 outline-none"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={mergeClassName(className, baseClass, overlayStyles.popup)}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
