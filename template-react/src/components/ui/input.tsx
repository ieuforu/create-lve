import { Input as InputPrimitive } from '@base-ui/react/input'
import { cva, type VariantProps } from 'class-variance-authority'
import { useCallback, useEffect, useRef, type ReactNode, type Ref } from 'react'

import { cn } from '#/lib/utils'

import { IconButton } from './button'
import { controlSizes, fieldBase, fieldVariants } from './controlSizes'
import { Icon } from './icon'
import styles from './input.module.css'
import { mergeClassName } from './mergeClassName'

const baseInputVariants = cva(
  [
    fieldBase,
    'flex rounded-md px-[calc(var(--field-gutter)-1px)] transition-[border-color,box-shadow,background-color] pointer-coarse:py-0 pointer-coarse:text-base/5 placeholder:text-muted-foreground',
    'disabled:cursor-not-allowed disabled:border-input data-disabled:cursor-not-allowed data-disabled:border-input',
    // Show the editing border for pointer and keyboard focus alike.
    'outline-none focus:border-input-focus forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1',
    'aria-invalid:focus:border-input-invalid aria-invalid:focus-visible:ring-2 aria-invalid:focus-visible:ring-destructive/18',
    'data-invalid:focus:border-input-invalid data-invalid:focus-visible:ring-2 data-invalid:focus-visible:ring-destructive/18',
  ],
  {
    variants: {
      size: {
        sm: [controlSizes.sm, '[--field-height:var(--control-sm)]'],
        default: [controlSizes.default, '[--field-height:var(--control-md)]'],
        lg: [controlSizes.lg, '[--field-height:var(--control-lg)]'],
      },
      // The text inset includes the 1px border. Keep it independent of height.
      gutterSize: {
        '2xs': '[--field-gutter:0.375rem]',
        xs: '[--field-gutter:0.5rem]',
        sm: '[--field-gutter:0.625rem]',
        md: '[--field-gutter:0.75rem]',
        lg: '[--field-gutter:0.875rem]',
        xl: '[--field-gutter:1rem]',
      },
      variant: fieldVariants,
      font: {
        sans: 'font-sans',
        mono: 'font-mono text-xs',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'outline',
      font: 'sans',
    },
  },
)

export type InputVariantProps = VariantProps<typeof baseInputVariants>

export function inputVariants({
  size,
  variant,
  font,
  gutterSize,
  className,
}: InputVariantProps & { className?: string } = {}) {
  return cn(
    baseInputVariants({
      size,
      font,
      variant,
      gutterSize: gutterSize ?? (size === 'sm' ? 'sm' : 'md'),
    }),
    className,
  )
}

export interface InputProps extends Omit<InputPrimitive.Props, 'size'>, InputVariantProps {
  /** Select existing text on mount or when this option becomes enabled. */
  autoSelect?: boolean
  pill?: boolean
  /** Hang the field gutter outside its text column. Leave space on that edge. */
  opticallyAlign?: 'start' | 'end'
  startAdornment?: ReactNode
  endAdornment?: ReactNode
  /** Pass a controlled value and reset it in this callback. */
  onClear?: () => void
  clearLabel?: string
}

// Keep React 19 callback refs (including their optional cleanup) and object refs intact.
export function useAutoSelect<T extends HTMLElement>(ref: Ref<T> | undefined, enabled?: boolean) {
  const field = useRef<T | null>(null)
  const attach = useCallback(
    (node: T | null) => {
      field.current = node
      if (typeof ref === 'function') return ref(node)
    },
    [ref],
  )
  const target = typeof ref === 'function' ? field : (ref ?? field)
  useEffect(() => {
    const node = target.current
    if (
      enabled &&
      (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement) &&
      !node.matches(':disabled')
    ) {
      node.focus()
      node.select()
    }
  }, [enabled, target])
  return enabled && typeof ref === 'function' ? attach : (ref ?? field)
}

function adornment(content: ReactNode) {
  return (
    <span className={styles.adornment} title={typeof content === 'string' ? content : undefined}>
      {content}
    </span>
  )
}

function focusField(control: Element) {
  const input = control
    .closest('[data-slot=input-group]')
    ?.querySelector<HTMLInputElement>(':scope > input')
  input?.focus({ preventScroll: true })
  return input
}

// Treat the input's gutters like the start and end of its editable text.
function selectEdge(field: HTMLInputElement, x: number, clicks: number) {
  if (field.selectionStart === null || field.matches(':disabled')) return
  if (clicks >= 3) return field.select()
  const { left, width } = field.getBoundingClientRect()
  const leftHalf = x < left + width / 2
  const start = getComputedStyle(field).direction === 'rtl' ? !leftHalf : leftHalf
  const text = field.value
  if (clicks === 2) {
    // Segment the actual text so double-clicking can select non-Latin words as well.
    const index = start ? text.search(/\S/u) : text.trimEnd().length - 1
    const word = new Intl.Segmenter(undefined, { granularity: 'word' })
      .segment(text)
      .containing(index)
    if (word) return field.setSelectionRange(word.index, word.index + word.segment.length)
  }
  const offset = start ? 0 : text.length
  field.setSelectionRange(offset, offset)
}

export function Input({
  className,
  size = 'default',
  variant,
  font = 'sans',
  gutterSize,
  pill,
  opticallyAlign,
  autoSelect,
  ref,
  startAdornment,
  endAdornment,
  onClear,
  clearLabel = 'Clear',
  ...props
}: InputProps) {
  const fieldRef = useAutoSelect(ref, autoSelect)
  const adorned = startAdornment != null || endAdornment != null || !!onClear
  const appearance = cn(
    inputVariants({ size, font, variant, gutterSize }),
    pill && 'rounded-full',
    opticallyAlign === 'start' && '-ms-(--field-gutter)',
    opticallyAlign === 'end' && '-me-(--field-gutter)',
  )
  const field = (
    <InputPrimitive
      ref={fieldRef}
      data-slot="input"
      className={mergeClassName(
        className,
        adorned
          ? 'w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed'
          : appearance,
        onClear && '[&::-webkit-search-cancel-button]:hidden',
      )}
      {...props}
    />
  )
  if (!adorned) return field
  const showClear = onClear && !props.disabled && !props.readOnly && !!String(props.value ?? '')
  return (
    <span
      data-slot="input-group"
      className={cn(
        appearance,
        styles.group,
        'items-center gap-2 py-0',
        size === 'sm' && '[--adornment-offset:-1px]',
      )}
      onMouseDown={(event) => {
        if (event.button !== 0 || !(event.target instanceof Element)) return
        const action = event.target.closest(
          'input, textarea, select, button, a, [role=button], [role=menuitem], [tabindex], [contenteditable]',
        )
        if (event.currentTarget.contains(action)) return
        event.preventDefault()
        const input = focusField(event.currentTarget)
        if (input) selectEdge(input, event.clientX, event.detail)
      }}
    >
      {startAdornment != null && adornment(startAdornment)}
      {field}
      {onClear && (
        <span
          data-slot="input-clear"
          className={cn(
            '-my-px flex size-6 shrink-0',
            endAdornment == null && 'me-[calc(0.375rem-var(--field-gutter))]',
          )}
        >
          {showClear && (
            <IconButton
              aria-label={clearLabel}
              type="button"
              size="sm"
              className="size-6 min-h-6 focus-visible:outline-offset-0"
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                const input = focusField(event.currentTarget)
                if (input && !input.matches(':disabled') && !input.readOnly) onClear()
              }}
            >
              <Icon name="close" size={14} />
            </IconButton>
          )}
        </span>
      )}
      {endAdornment != null && adornment(endAdornment)}
    </span>
  )
}
