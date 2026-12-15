import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'

import { composeClassName } from '#/lib/utils'

import overlayStyles from './overlay.module.css'
import styles from './tooltip.module.css'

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
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className={overlayStyles.positioner}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={composeClassName([styles.popup, overlayStyles.popup], className)}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
