import { useDirection } from '@base-ui/react/direction-provider'
import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext, useState, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { usePortalScope } from './theme-scope'
import { controlSizes, fieldBase, fieldVariants } from './controlSizes'
import { IconButton } from './button'
import { Icon } from './icon'
import { mergeClassName } from './mergeClassName'
import itemStyles from './menuItem.module.css'
import overlayStyles from './overlay.module.css'
import { SelectIndicator } from './selectIndicator'
import { skipDisabled } from './skipDisabled'
import { Spinner } from './spinner'
import { typography } from './typography'

const SearchContext = createContext(false)

function hasLongList(items: SelectPrimitive.Root.Props<unknown>['items']) {
  if (!items) return false
  if (!Array.isArray(items)) return Object.keys(items).length > 15
  let count = 0
  for (const item of items) {
    count += Array.isArray(item.items) ? item.items.length : 1
    if (count > 15) return true
  }
  return false
}

export interface SelectProps<
  Value,
  Multiple extends boolean | undefined = false,
> extends SelectPrimitive.Root.Props<Value, Multiple> {
  /** Defaults to true above 15 initial items. Set explicitly for async or JSX-only lists. */
  searchable?: boolean
}

export function Select<Value, Multiple extends boolean | undefined = false>({
  searchable,
  ...props
}: SelectProps<Value, Multiple>) {
  // Switching providers remounts the root and loses uncontrolled state.
  const [initialSearch] = useState(() => hasLongList(props.items))
  const enabled = searchable ?? initialSearch
  const root = <SelectPrimitive.Root {...props} />
  return (
    <SearchContext value={enabled}>
      {enabled ? (
        <SelectPrimitive.FilterProvider autoHighlight>{root}</SelectPrimitive.FilterProvider>
      ) : (
        root
      )}
    </SearchContext>
  )
}
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

const selectTriggerVariants = cva(
  [
    fieldBase,
    'group/select inline-flex cursor-pointer items-center justify-between gap-2 rounded-full font-medium transition-[border-color,background-color] select-none data-placeholder:text-muted-foreground',
    'disabled:pointer-events-none data-disabled:pointer-events-none',
    'focus-visible:outline-2 data-pointer-return:focus-visible:outline-none focus-visible:outline-offset-2 focus-visible:outline-ring',
    'aria-invalid:focus-visible:outline-input-invalid data-invalid:focus-visible:outline-input-invalid',
  ],
  {
    variants: {
      size: {
        sm: [controlSizes.sm, 'ps-3 pe-2.5'],
        default: [controlSizes.default, 'ps-3.75 pe-3.25'],
        lg: [controlSizes.lg, 'ps-3.75 pe-3.25'],
      },
      variant: {
        ghost:
          'border-transparent bg-transparent not-data-disabled:hover:bg-soft data-popup-open:bg-soft active:bg-soft-active focus-visible:-outline-offset-1',
        outline: [fieldVariants.outline, 'focus-visible:-outline-offset-1'],
        soft: [
          fieldVariants.soft,
          'not-data-disabled:hover:bg-soft-hover data-popup-open:bg-soft-hover active:bg-soft-active',
        ],
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'outline',
    },
  },
)

export interface SelectTriggerProps
  extends SelectPrimitive.Trigger.Props, VariantProps<typeof selectTriggerVariants> {
  /** Reset the controlled value (usually to null) without opening the list. */
  onClear?: () => void
  clearLabel?: string
  /** Keep the value and tab stop while options load. */
  loading?: boolean
  invalid?: boolean
  /** Decorative leading content. */
  startAdornment?: ReactNode
  dropdownIconType?: 'dropdown' | 'chevronDown' | 'none'
  pill?: boolean
  block?: boolean
  /** Hang the inline gutter outside the text column of a compact trigger. */
  opticallyAlign?: 'start' | 'end'
}

function preventActivation(event: { preventDefault(): void; preventBaseUIHandler(): void }) {
  event.preventDefault()
  event.preventBaseUIHandler()
}

export function SelectTrigger({
  className,
  size = 'default',
  variant,
  children,
  loading,
  invalid,
  pill = true,
  block = true,
  startAdornment,
  dropdownIconType = 'dropdown',
  opticallyAlign,
  onClear,
  clearLabel = 'Clear selection',
  onFocus,
  onKeyDown,
  ...props
}: SelectTriggerProps) {
  // A trigger reached by Tab can retain :focus-visible after a mouse selection.
  // Let Base UI restore focus and suppress only that pointer return.
  const [pointerReturn, setPointerReturn] = useState(false)
  const small = size === 'sm'
  const indicator = dropdownIconType !== 'none'
  const inlineLayout =
    !block &&
    cn(
      'w-fit max-w-full',
      opticallyAlign === 'start' && (small ? '-ms-2.5' : '-ms-3'),
      opticallyAlign === 'end' && (small ? '-me-2.5' : '-me-3'),
    )
  const trigger = (
    <SelectPrimitive.Trigger
      {...props}
      data-slot="select-trigger"
      aria-invalid={invalid || props['aria-invalid']}
      aria-busy={loading || props['aria-busy']}
      aria-disabled={loading || props['aria-disabled']}
      onPointerDown={loading ? preventActivation : props.onPointerDown}
      onMouseDown={loading ? preventActivation : props.onMouseDown}
      onClick={loading ? preventActivation : props.onClick}
      data-pointer-return={pointerReturn ? '' : undefined}
      onFocus={(event) => {
        setPointerReturn(!!event.relatedTarget?.closest?.('[data-pointer-list]'))
        onFocus?.(event)
      }}
      onKeyDown={(event) => {
        setPointerReturn(false)
        if (loading) {
          event.preventBaseUIHandler()
          if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) event.preventDefault()
          return
        }
        onKeyDown?.(event)
        if (event.currentTarget.getAttribute('aria-expanded') === 'true') return
        // Only Space or an arrow opens a closed field. Typing outside the
        // popup must not silently change a submitted value.
        if (event.key === 'Enter') event.preventDefault()
        if (event.key === 'Enter' || (event.key.length === 1 && event.key !== ' ')) {
          event.preventBaseUIHandler()
        }
      }}
      className={mergeClassName(
        className,
        selectTriggerVariants({ size, variant }),
        onClear ? 'peer' : inlineLayout,
        !pill &&
          (small
            ? 'rounded-sm px-[calc(2.5*var(--spacing)-1px)]'
            : 'rounded-md px-[calc(3*var(--spacing)-1px)]'),
        loading && 'cursor-wait',
      )}
    >
      {startAdornment && (
        <span
          aria-hidden="true"
          className={cn(
            'grid shrink-0 place-items-center [&>svg]:size-full',
            small ? 'size-4' : 'size-4.5',
            pill ? (small ? '-ms-0.5' : '-ms-1') : '-ms-px',
          )}
        >
          {startAdornment}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate text-start">{children}</span>
      {(loading || indicator || onClear) && (
        <SelectPrimitive.Icon
          className={cn(
            'relative inline-flex shrink-0 items-center',
            onClear &&
              (indicator || !loading) &&
              'ps-6 group-data-placeholder/select:ps-0 group-data-disabled/select:ps-0 group-data-readonly/select:ps-0',
            !indicator &&
              !loading &&
              'group-data-placeholder/select:hidden group-data-disabled/select:hidden group-data-readonly/select:hidden',
          )}
          aria-hidden="true"
        >
          {indicator && (
            <SelectIndicator
              size={size ?? 'default'}
              chevron={dropdownIconType === 'chevronDown'}
              className={loading ? 'invisible' : undefined}
            />
          )}
          {loading && (
            <Spinner size={small ? 14 : 16} className={indicator ? 'absolute end-0' : undefined} />
          )}
        </SelectPrimitive.Icon>
      )}
    </SelectPrimitive.Trigger>
  )
  if (!onClear) return trigger

  // Keep the action outside the combobox so each can be reached with Tab.
  return (
    <span className={cn('relative inline-flex w-full min-w-0 items-center', inlineLayout)}>
      {trigger}
      {!loading && (
        <IconButton
          aria-label={clearLabel}
          type="button"
          size="sm"
          className={cn(
            'absolute peer-data-disabled:hidden peer-data-readonly:hidden peer-data-placeholder:hidden',
            'size-6',
            !indicator ? 'end-1.5' : small ? 'end-5' : 'end-6',
          )}
          onClick={(event) => {
            const control = event.currentTarget.previousElementSibling
            if (
              !(control instanceof HTMLElement) ||
              control.matches('[data-disabled],[data-readonly],[data-placeholder]')
            )
              return
            // The clear button disappears. Keep keyboard navigation on this field
            // and suppress the keyboard ring for pointer activation only.
            control.focus({ preventScroll: true })
            setPointerReturn(event.detail > 0)
            onClear()
          }}
        >
          <Icon name="close" size={small ? 14 : 15} />
        </IconButton>
      )}
    </span>
  )
}

export interface SelectContentProps extends SelectPrimitive.Popup.Props {
  side?: SelectPrimitive.Positioner.Props['side']
  sideOffset?: SelectPrimitive.Positioner.Props['sideOffset']
  positionerProps?: Omit<
    SelectPrimitive.Positioner.Props,
    'children' | 'side' | 'align' | 'sideOffset'
  >
  searchLabel?: string
  emptyMessage?: string
  align?: SelectPrimitive.Positioner.Props['align']
}

export function SelectContent({
  className,
  side,
  sideOffset = 5,
  positionerProps,
  align = 'center',
  searchLabel = 'Search options',
  emptyMessage = 'No results found.',
  children,
  ...props
}: SelectContentProps) {
  const direction = useDirection()
  const searchable = useContext(SearchContext)
  const baseClass =
    'max-h-[min(25rem,var(--available-height))] w-(--anchor-width) max-w-(--available-width) overflow-y-auto overscroll-contain rounded-lg bg-popover p-1.5 text-popover-foreground shadow-overlay forced-colors:outline outline-none'

  return (
    <SelectPrimitive.Portal {...usePortalScope()}>
      <SelectPrimitive.Positioner
        dir={direction}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={false}
        {...positionerProps}
        className={mergeClassName(positionerProps?.className, 'z-(--layer-overlay) outline-none')}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={mergeClassName(
            className,
            baseClass,
            overlayStyles.popup,
            searchable && 'flex flex-col overflow-hidden',
          )}
          {...props}
        >
          {searchable && (
            <div className="mb-1.5 flex min-h-8 shrink-0 items-center gap-1.5 rounded-md border border-input px-2 focus-within:border-input-focus">
              <Icon name="search" size={16} className="shrink-0 text-muted-foreground" />
              <SelectPrimitive.Input
                aria-label={searchLabel}
                placeholder={searchLabel}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                onKeyDown={(event) => {
                  // The Enter that accepts an IME candidate must not also pick a result.
                  if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
                    event.preventBaseUIHandler()
                    event.stopPropagation()
                  }
                }}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground pointer-coarse:text-base"
              />
            </div>
          )}
          <SelectPrimitive.List
            className={cn(
              'flex min-w-0 flex-col',
              searchable && 'overflow-y-auto overscroll-contain',
            )}
            onPointerDownCapture={(event) =>
              event.currentTarget.setAttribute('data-pointer-list', '')
            }
            onKeyDownCapture={(event) => {
              event.currentTarget.removeAttribute('data-pointer-list')
              skipDisabled(event, 'option')
            }}
          >
            {children}
          </SelectPrimitive.List>
          {searchable && (
            <SelectPrimitive.Empty className="px-2 py-3 text-center text-sm text-muted-foreground empty:hidden">
              {emptyMessage}
            </SelectPrimitive.Empty>
          )}
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  const baseClass =
    'flex min-h-8 scroll-my-4 cursor-pointer items-center gap-1 rounded-[calc(var(--radius-lg)-1.5*var(--spacing))] px-2 py-1.5 text-sm/5 tracking-normal text-foreground outline-none select-none forced-colors:data-highlighted:outline forced-colors:data-highlighted:-outline-offset-2 data-selected:font-semibold data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled)'

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={mergeClassName(className, itemStyles.item, baseClass)}
      {...props}
    >
      <span className="w-(--icon-size) shrink-0" aria-hidden="true">
        <SelectPrimitive.ItemIndicator className="grid place-items-center">
          <Icon name="check" size={16} className="size-(--icon-size) scale-x-80" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText className="min-w-0 wrap-anywhere">
        {children}
      </SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

export function SelectGroupLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  const baseClass = cn(typography.description, 'px-2 py-1.5 wrap-anywhere text-muted-foreground')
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
