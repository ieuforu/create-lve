import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'
import { useState } from 'react'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { controlSizes, fieldBase, fieldVariants } from './controlSizes'
import { Icon } from './icon'
import { mergeClassName } from './mergeClassName'
import overlayStyles from './overlay.module.css'
import { typography } from './typography'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

const selectTriggerVariants = cva(
  [
    fieldBase,
    'inline-flex cursor-pointer items-center justify-between gap-2 rounded-full font-medium transition-[border-color,background-color] select-none data-placeholder:text-muted-foreground',
    'disabled:pointer-events-none data-disabled:pointer-events-none',
    'focus-visible:outline-2 data-pointer-return:focus-visible:outline-none focus-visible:outline-offset-2 focus-visible:outline-ring',
    'aria-invalid:focus-visible:outline-destructive data-invalid:focus-visible:outline-destructive',
  ],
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
  onFocus,
  onKeyDown,
  ...props
}: SelectTriggerProps) {
  // A trigger reached by Tab can retain :focus-visible after a mouse selection.
  // Let Base UI restore focus and suppress only that pointer return.
  const [pointerReturn, setPointerReturn] = useState(false)
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-pointer-return={pointerReturn ? '' : undefined}
      onFocus={(event) => {
        setPointerReturn(!!event.relatedTarget?.closest?.('[data-pointer-list]'))
        onFocus?.(event)
      }}
      onKeyDown={(event) => {
        setPointerReturn(false)
        onKeyDown?.(event)
      }}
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
          <SelectPrimitive.List
            className="flex flex-col"
            onPointerDownCapture={(event) =>
              event.currentTarget.setAttribute('data-pointer-list', '')
            }
            onKeyDownCapture={(event) => event.currentTarget.removeAttribute('data-pointer-list')}
          >
            {children}
          </SelectPrimitive.List>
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
          <Icon name="check" size={16} weight="bold" className="size-(--icon-size)" />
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
