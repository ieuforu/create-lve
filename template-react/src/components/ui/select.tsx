import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import overlayStyles from './overlay.module.css'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

const selectTriggerVariants = cva(
  'inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-card text-foreground shadow-control transition-[border-color,box-shadow,background-color] outline-none select-none hover:border-muted-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 disabled:pointer-events-none disabled:bg-muted/70 disabled:text-muted-foreground data-placeholder:text-muted-foreground forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1',
  {
    variants: {
      size: {
        sm: 'min-h-7.5 px-2.5 py-1 text-xs',
        default: 'min-h-8.5 px-3 py-1.5 text-[13px]',
        lg: 'min-h-10 px-3.5 py-2 text-sm',
      },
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
      className={
        typeof className === 'function'
          ? (state) => cn(selectTriggerVariants({ size }), className(state))
          : cn(selectTriggerVariants({ size }), className)
      }
      {...props}
    >
      <span className="truncate">{children}</span>
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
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
  const baseClass =
    'max-h-72 min-w-(--anchor-width) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay outline-none'

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={false}
        className="z-50 outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={
            typeof className === 'function'
              ? (state) => cn(baseClass, overlayStyles.popup, className(state))
              : cn(baseClass, overlayStyles.popup, className)
          }
          {...props}
        >
          <SelectPrimitive.List className="flex flex-col gap-0.5">{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  const baseClass =
    'relative flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-[13px] text-foreground outline-none select-none data-highlighted:bg-accent data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-45'

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    >
      <SelectPrimitive.ItemText className="truncate">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="shrink-0 text-brand">
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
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
  const baseClass = 'px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground'
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  const baseClass = '-mx-1 my-1 h-px bg-border'
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}
