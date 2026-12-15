import { Select as SelectPrimitive } from '@base-ui/react/select'

import { composeClassName } from '#/lib/utils'

import overlayStyles from './overlay.module.css'
import styles from './select.module.css'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

export type SelectTriggerSize = 'sm' | 'default' | 'lg'

export interface SelectTriggerProps extends SelectPrimitive.Trigger.Props {
  size?: SelectTriggerSize
}

export function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={composeClassName(styles.trigger, className)}
      {...props}
    >
      <span className={styles.triggerText}>{children}</span>
      <SelectPrimitive.Icon className={styles.triggerIcon} aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" className={styles.icon}>
          <path
            d="M4.5 6.25 8 9.75l3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export interface SelectContentProps extends SelectPrimitive.Popup.Props {
  side?: SelectPrimitive.Positioner.Props['side']
  sideOffset?: number
  align?: SelectPrimitive.Positioner.Props['align']
}

export function SelectContent({
  className,
  side,
  sideOffset = 6,
  align = 'start',
  children,
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={false}
        className={overlayStyles.positioner}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={composeClassName([styles.popup, overlayStyles.popup], className)}
          {...props}
        >
          <SelectPrimitive.List className={styles.list}>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={composeClassName(styles.item, className)}
      {...props}
    >
      <SelectPrimitive.ItemText className={styles.itemText}>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className={styles.itemIndicator}>
        <svg viewBox="0 0 16 16" fill="none" className={styles.icon} aria-hidden="true">
          <path
            d="M3.5 8.5 6.5 11.5 12.5 4.75"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export function SelectGroupLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={composeClassName(styles.groupLabel, className)}
      {...props}
    />
  )
}

export function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={composeClassName(styles.separator, className)}
      {...props}
    />
  )
}
