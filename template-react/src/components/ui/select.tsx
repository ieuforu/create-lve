import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { controlSizes, fieldVariants } from './controlSizes'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'
import { typography } from './typography'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

const selectTriggerVariants = cva(
  'inline-flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-full border font-medium tracking-normal text-foreground motion-reduce:transition-none transition-[border-color,background-color] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:bg-muted/70 disabled:text-muted-foreground data-disabled:pointer-events-none data-disabled:bg-muted/70 data-disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive data-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-placeholder:text-muted-foreground',
  {
    variants: {
      size: {
        sm: [controlSizes.sm, 'ps-[calc(3*var(--spacing)-1px)] pe-2'],
        default: [controlSizes.default, 'ps-[calc(4*var(--spacing)-1px)] pe-2.5'],
        lg: [controlSizes.lg, 'ps-[calc(5*var(--spacing)-1px)] pe-3'],
      },
      variant: fieldVariants,
    },
    defaultVariants: {
      size: 'default',
      variant: 'outline',
    },
  },
)

export interface SelectTriggerProps
  extends SelectPrimitive.Trigger.Props, VariantProps<typeof selectTriggerVariants> {}

export function SelectTrigger({
  className,
  size = 'default',
  variant,
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={mergeClassName(className, selectTriggerVariants({ size, variant }))}
      {...props}
    >
      <span className="truncate">{children}</span>
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" className="size-(--icon-size)">
          <path
            d="M5 6 8 3l3 3M5 10l3 3 3-3"
            stroke="currentColor"
            strokeWidth="1.4"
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
  sideOffset = 4,
  positionerProps,
  align = 'start',
  children,
  ...props
}: SelectContentProps) {
  const baseClass =
    'max-h-[min(18rem,var(--available-height))] min-w-[min(var(--anchor-width),var(--available-width))] overflow-y-auto max-w-(--available-width) rounded-lg bg-popover p-1.5 text-popover-foreground shadow-overlay forced-colors:outline outline-none'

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
    'flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius-lg)-1.5*var(--spacing))] px-2 py-1.5 text-sm tracking-normal pointer-coarse:min-h-11 text-foreground outline-none select-none data-highlighted:bg-accent data-selected:font-semibold data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled)'

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={mergeClassName(className, baseClass)}
      {...props}
    >
      <span className="w-(--icon-size) shrink-0" aria-hidden="true">
        <SelectPrimitive.ItemIndicator>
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
      </span>
      <SelectPrimitive.ItemText className="truncate">{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

export function SelectGroupLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  const baseClass = cn(typography.caption, 'px-2 py-1.5 text-muted-foreground')
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}

export function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  const baseClass = '-mx-1.5 my-1.5 h-px bg-border'
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}
