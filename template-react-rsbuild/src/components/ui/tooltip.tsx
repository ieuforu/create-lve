import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'

import { cn } from '#/lib/utils'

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
  sideOffset = 6,
  align,
  children,
  ...props
}: TooltipContentProps) {
  const baseClass =
    'max-w-xs rounded-md bg-primary px-2.5 py-1 text-xs leading-snug font-medium text-primary-foreground shadow-overlay'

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
          className={
            typeof className === 'function'
              ? (state) => cn(baseClass, overlayStyles.popup, className(state))
              : cn(baseClass, overlayStyles.popup, className)
          }
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
