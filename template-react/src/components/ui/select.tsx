import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { controlSizes } from './controlSizes'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'
import { typography } from './typography'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

const selectTriggerVariants = cva(
  'inline-flex w-full min-w-0 cursor-pointer items-center justify-between rounded-lg border border-input bg-card text-foreground shadow-input motion-reduce:transition-none transition-[border-color,box-shadow,background-color] outline-none select-none not-disabled:not-data-disabled:not-aria-invalid:not-data-invalid:hover:border-muted-foreground/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15 disabled:pointer-events-none disabled:bg-muted/70 disabled:text-muted-foreground data-disabled:pointer-events-none data-disabled:bg-muted/70 data-disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/18 data-invalid:border-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive/18 data-placeholder:text-muted-foreground forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1',
  {
    variants: {
      size: controlSizes,
    },
    defaultVariants: {
      size: 'default',
    },
  },
)

export interface SelectTriggerProps
  extends SelectPrimitive.Trigger.Props, VariantProps<typeof selectTriggerVariants> {}

export function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={mergeClassName(className, selectTriggerVariants({ size }))}
      {...props}
    >
      <span className="truncate">{children}</span>
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" className="size-(--icon-size)">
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
  sideOffset?: SelectPrimitive.Positioner.Props['sideOffset']
  positionerProps?: Omit<
    SelectPrimitive.Positioner.Props,
    'children' | 'side' | 'align' | 'sideOffset'
  >
  align?: SelectPrimitive.Positioner.Props['align']
}

export function SelectContent({
  className,
  side,
  sideOffset = 8,
  positionerProps,
  align = 'start',
  children,
  ...props
}: SelectContentProps) {
  const baseClass =
    'max-h-[min(18rem,var(--available-height))] min-w-(--anchor-width) overflow-y-auto max-w-(--available-width) rounded-lg bg-popover p-1 text-popover-foreground shadow-overlay inset-ring inset-ring-border outline-none'

  return (
    <SelectPrimitive.Portal {...usePortalScope()}>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={false}
        {...positionerProps}
        className={mergeClassName(positionerProps?.className, 'z-(--layer-overlay) outline-none')}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={mergeClassName(className, baseClass, overlayStyles.popup)}
          {...props}
        >
          <SelectPrimitive.List className="flex flex-col">{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  const baseClass =
    'relative flex min-h-(--control-md) cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1 text-sm pointer-coarse:min-h-11 text-foreground outline-none select-none data-highlighted:bg-accent data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled)'

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={mergeClassName(className, baseClass)}
      {...props}
    >
      <SelectPrimitive.ItemText className="truncate">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="shrink-0 text-brand-text">
        <svg viewBox="0 0 16 16" fill="none" className="size-(--icon-size)" aria-hidden="true">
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
  const baseClass = cn(typography.caption, 'px-3 py-1 text-muted-foreground')
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  const baseClass = 'mx-2 my-1 h-px bg-border'
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}
