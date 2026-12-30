import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { createContext, useContext } from 'react'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'

// Base UI defaults to 600ms outside a provider. Standalone triggers should
// match grouped ones without overriding the provider's configured delay.
const defaultDelay = 150
const TooltipDelay = createContext(defaultDelay)

export function TooltipProvider({
  delay = defaultDelay,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipDelay value={delay}>
      <TooltipPrimitive.Provider delay={delay} {...props} />
    </TooltipDelay>
  )
}

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger: typeof TooltipPrimitive.Trigger = ({ delay, ...props }) => {
  const groupDelay = useContext(TooltipDelay)
  return <TooltipPrimitive.Trigger {...props} delay={delay ?? groupDelay} />
}

const gutters = { sm: 'px-3 py-2', md: 'px-4 py-3', lg: 'px-4.5 py-3.5' }

export interface TooltipContentProps extends TooltipPrimitive.Popup.Props {
  /** Inverse, low profile hint for short labels. */
  compact?: boolean
  gutterSize?: keyof typeof gutters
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
  sideOffset = 5,
  compact = false,
  gutterSize = 'md',
  positionerProps,
  align,
  children,
  ...props
}: TooltipContentProps) {
  const baseClass = cn(
    'max-w-[min(18.75rem,var(--available-width))] cursor-default rounded-md wrap-anywhere text-sm/5 shadow-overlay forced-colors:border',
    compact
      ? 'bg-[light-dark(var(--mint-gray-700),var(--mint-gray-300))] px-2 py-0.5 text-primary-foreground'
      : ['bg-popover text-popover-foreground', gutters[gutterSize]],
  )

  return (
    <TooltipPrimitive.Portal {...usePortalScope()}>
      <TooltipPrimitive.Positioner
        collisionPadding={15}
        side={side}
        sideOffset={sideOffset}
        align={align}
        {...positionerProps}
        className={mergeClassName(
          positionerProps?.className,
          'z-(--layer-overlay) outline-none data-anchor-hidden:invisible',
        )}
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
