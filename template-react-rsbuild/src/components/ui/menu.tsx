import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import overlayStyles from './overlay.module.css'

export const Menu = MenuPrimitive.Root
export const MenuTrigger = MenuPrimitive.Trigger
export const MenuGroup = MenuPrimitive.Group

export interface MenuContentProps extends MenuPrimitive.Popup.Props {
  side?: MenuPrimitive.Positioner.Props['side']
  sideOffset?: number
  align?: MenuPrimitive.Positioner.Props['align']
}

export function MenuContent({
  className,
  side,
  sideOffset = 6,
  align = 'end',
  children,
  ...props
}: MenuContentProps) {
  const baseClass =
    'min-w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay outline-none'

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={
            typeof className === 'function'
              ? (state) => cn(baseClass, overlayStyles.popup, className(state))
              : cn(baseClass, overlayStyles.popup, className)
          }
          {...props}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

const menuItemVariants = cva(
  'flex min-h-8 cursor-pointer items-center justify-between gap-3 rounded-sm px-2.5 py-1.5 text-[13px] outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-45',
  {
    variants: {
      variant: {
        default: 'text-foreground data-highlighted:bg-accent',
        destructive:
          'text-destructive data-highlighted:bg-destructive-soft data-highlighted:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface MenuItemProps
  extends MenuPrimitive.Item.Props, VariantProps<typeof menuItemVariants> {}

export function MenuItem({ className, variant = 'default', ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      data-variant={variant}
      className={
        typeof className === 'function'
          ? (state) => cn(menuItemVariants({ variant }), className(state))
          : cn(menuItemVariants({ variant }), className)
      }
      {...props}
    />
  )
}

export function MenuGroupLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  const baseClass = 'px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground'
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  const baseClass = '-mx-1 my-1 h-px bg-border'
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function MenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn('font-mono text-[11px] text-muted-foreground', className)}
      {...props}
    />
  )
}
