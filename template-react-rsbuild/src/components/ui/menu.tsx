import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'

import { composeClassName, cx } from '#/lib/utils'

import styles from './menu.module.css'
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
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className={overlayStyles.positioner}
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={composeClassName([styles.popup, overlayStyles.popup], className)}
          {...props}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export type MenuItemVariant = 'default' | 'destructive'

export interface MenuItemProps extends MenuPrimitive.Item.Props {
  variant?: MenuItemVariant
}

export function MenuItem({ className, variant = 'default', ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      data-variant={variant}
      className={composeClassName(styles.item, className)}
      {...props}
    />
  )
}

export function MenuGroupLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      className={composeClassName(styles.groupLabel, className)}
      {...props}
    />
  )
}

export function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={composeClassName(styles.separator, className)}
      {...props}
    />
  )
}

export function MenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="menu-shortcut" className={cx(styles.shortcut, className)} {...props} />
}
