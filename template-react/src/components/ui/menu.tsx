import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'
import { typography } from './typography'

export const Menu = MenuPrimitive.Root
export const MenuTrigger = MenuPrimitive.Trigger
export const MenuGroup = MenuPrimitive.Group

export interface MenuContentProps extends MenuPrimitive.Popup.Props {
  side?: MenuPrimitive.Positioner.Props['side']
  sideOffset?: MenuPrimitive.Positioner.Props['sideOffset']
  positionerProps?: Omit<
    MenuPrimitive.Positioner.Props,
    'children' | 'side' | 'align' | 'sideOffset'
  >
  align?: MenuPrimitive.Positioner.Props['align']
}

export function MenuContent({
  className,
  side,
  sideOffset = 8,
  positionerProps,
  align = 'end',
  children,
  ...props
}: MenuContentProps) {
  const baseClass =
    'max-h-(--available-height) min-w-44 overflow-y-auto wrap-anywhere max-w-(--available-width) rounded-lg bg-popover p-1.5 text-popover-foreground shadow-overlay forced-colors:outline outline-none'

  return (
    <MenuPrimitive.Portal {...usePortalScope()}>
      <MenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        {...positionerProps}
        className={mergeClassName(positionerProps?.className, 'z-(--layer-overlay) outline-none')}
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={mergeClassName(className, baseClass, overlayStyles.popup)}
          {...props}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

const menuItemVariants = cva(
  'flex min-h-(--control-md) cursor-pointer items-center justify-between gap-1.5 rounded-[calc(var(--radius-lg)-1.5*var(--spacing))] px-2 py-1.5 text-sm pointer-coarse:min-h-11 outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled)',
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
      className={mergeClassName(className, menuItemVariants({ variant }))}
      {...props}
    />
  )
}

export function MenuGroupLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  const baseClass = cn(typography.caption, 'px-2 py-1.5 text-muted-foreground')
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  const baseClass = '-mx-1.5 my-1.5 h-px bg-border'
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function MenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn('font-mono text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}
