import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext, type ComponentProps } from 'react'

import { cn } from '#/lib/utils'

import { Icon } from './icon'
import { isExternalHref, newTabRel } from './linkTarget'
import { usePopupFocus } from './popupFocus'
import { usePortalScope } from './theme-scope'
import { mergeClassName } from './mergeClassName'
import itemStyles from './menuItem.module.css'
import overlayStyles from './overlay.module.css'
import { skipDisabled } from './skipDisabled'
import { typography } from './typography'

const MenuLoopFocus = createContext(true)

export function Menu<Payload = unknown>({
  // Let an outside click dismiss the menu and reach its target in one gesture.
  modal = false,
  onOpenChange,
  ...props
}: MenuPrimitive.Root.Props<Payload>) {
  const handleOpenChange = usePopupFocus(onOpenChange)
  return (
    <MenuLoopFocus value={props.loopFocus ?? true}>
      <MenuPrimitive.Root {...props} modal={modal} onOpenChange={handleOpenChange} />
    </MenuLoopFocus>
  )
}

export const MenuTrigger = MenuPrimitive.Trigger
export const MenuGroup = MenuPrimitive.Group

export function MenuSub({ onOpenChange, ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return (
    <MenuLoopFocus value={props.loopFocus ?? true}>
      <MenuPrimitive.SubmenuRoot
        {...props}
        onOpenChange={(open, details) => {
          // A diagonal crossing can queue a sibling hover before the pointer lands
          // in this menu. Ignore that stale close only while it still owns focus.
          const trigger = details.trigger
          if (!open && details.reason === 'sibling-open' && trigger) {
            const id = trigger.getAttribute('aria-controls')
            const popup = id && trigger.ownerDocument.getElementById(id)
            if (popup && popup.matches(':hover:focus-within')) {
              details.cancel()
              return
            }
          }
          onOpenChange?.(open, details)
        }}
      />
    </MenuLoopFocus>
  )
}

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
  sideOffset = 5,
  positionerProps,
  align = 'center',
  children,
  onKeyDownCapture,
  ...props
}: MenuContentProps) {
  const loopFocus = useContext(MenuLoopFocus)
  const baseClass =
    'max-h-(--available-height) min-w-[min(18.75rem,var(--available-width))] overflow-y-auto overscroll-contain scroll-py-1.5 wrap-anywhere max-w-(--available-width) rounded-lg bg-popover p-1.5 text-popover-foreground shadow-overlay forced-colors:outline outline-none'

  return (
    <MenuPrimitive.Portal {...usePortalScope()}>
      <MenuPrimitive.Positioner
        collisionPadding={{ left: 12, right: 12, top: 30, bottom: 30 }}
        side={side}
        sideOffset={sideOffset}
        align={align}
        {...positionerProps}
        className={mergeClassName(positionerProps?.className, 'z-(--layer-overlay) outline-none')}
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          onKeyDownCapture={(event) => {
            onKeyDownCapture?.(event)
            skipDisabled(event, 'menuitem', loopFocus)
          }}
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
  [
    itemStyles.item,
    'flex min-h-(--control-md) cursor-pointer items-center justify-start gap-1.5 rounded-[calc(var(--radius-lg)-1.5*var(--spacing))] px-2 py-[calc(var(--control-padding-y)+0.5*var(--spacing))] text-sm/5 outline-none select-none forced-colors:data-highlighted:outline forced-colors:data-highlighted:-outline-offset-2 data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled)',
  ],
  {
    variants: {
      variant: {
        default: 'text-foreground',
        destructive: 'text-destructive [--item-highlight:var(--destructive-soft)]',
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

export interface MenuLinkItemProps extends MenuPrimitive.LinkItem.Props {
  href: string
  external?: boolean
}

export function MenuLinkItem({
  href,
  external = isExternalHref(href),
  target = external ? '_blank' : undefined,
  rel,
  className,
  ...props
}: MenuLinkItemProps) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="menu-link-item"
      href={href}
      target={target}
      rel={target?.toLowerCase() === '_blank' ? newTabRel(rel) : rel}
      closeOnClick
      className={mergeClassName(className, menuItemVariants())}
      {...props}
    />
  )
}

type IndicatorPosition = 'start' | 'end'

const indicatorClass =
  'grid size-4 shrink-0 place-items-center rounded-full border border-choice-edge text-primary-foreground data-unchecked:*:invisible data-checked:border-primary data-checked:bg-primary motion-safe:transition-colors forced-colors:border-[ButtonText] forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] forced-colors:forced-color-adjust-none'

export const MenuRadioGroup = MenuPrimitive.RadioGroup

export interface MenuRadioItemProps extends MenuPrimitive.RadioItem.Props {
  indicatorPosition?: IndicatorPosition
}

export function MenuRadioItem({
  indicatorPosition = 'end',
  children,
  className,
  ...props
}: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      closeOnClick
      className={mergeClassName(className, menuItemVariants(), 'gap-2')}
      {...props}
    >
      <MenuPrimitive.RadioItemIndicator
        keepMounted
        className={cn(indicatorClass, indicatorPosition === 'end' && 'order-last ms-auto')}
      >
        <span className="size-1.5 rounded-full bg-current" />
      </MenuPrimitive.RadioItemIndicator>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

export interface MenuCheckboxItemProps extends MenuPrimitive.CheckboxItem.Props {
  indicatorPosition?: IndicatorPosition
  indicatorVariant?: 'solid' | 'ghost'
}

export function MenuCheckboxItem({
  indicatorPosition = 'end',
  indicatorVariant = 'solid',
  children,
  className,
  ...props
}: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      closeOnClick
      className={mergeClassName(className, menuItemVariants(), 'gap-2')}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator
        keepMounted
        className={cn(
          indicatorVariant === 'solid'
            ? indicatorClass
            : 'grid size-4 shrink-0 place-items-center data-unchecked:*:invisible',
          indicatorPosition === 'end' && 'order-last ms-auto',
        )}
      >
        <Icon name="check" size={14} weight="bold" />
      </MenuPrimitive.CheckboxItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

export function MenuSubTrigger({
  className,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      closeDelay={180}
      className={mergeClassName(className, menuItemVariants(), 'group/submenu')}
      {...props}
    >
      {children}
      <Icon
        name="chevronRight"
        size={16}
        className="-me-0.5 ms-auto shrink-0 opacity-75 transition-opacity group-data-highlighted/submenu:opacity-100 group-data-popup-open/submenu:opacity-100 motion-reduce:transition-none rtl:rotate-180"
      />
    </MenuPrimitive.SubmenuTrigger>
  )
}

export function MenuSubContent({ className, positionerProps, ...props }: MenuContentProps) {
  return (
    <MenuContent
      align="start"
      side="inline-end"
      sideOffset={4}
      className={mergeClassName(className, 'min-w-auto')}
      positionerProps={{
        // Align the first item to its opener unless collision handling stacks the panels.
        alignOffset: ({ side }) => (side === 'top' || side === 'bottom' ? 0 : -6),
        ...positionerProps,
      }}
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
      className={cn('ms-auto font-mono text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}
