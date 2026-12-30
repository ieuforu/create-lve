import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react'
import { cn } from '#/lib/utils'
import { typography } from './typography'

export interface SliderProps extends Pick<
  SliderPrimitive.Root.Props<number>,
  | 'name'
  | 'form'
  | 'disabled'
  | 'min'
  | 'max'
  | 'step'
  | 'largeStep'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onValueCommitted'
> {
  label: string
  marks?: readonly number[]
  showValue?: boolean
  formatValue?: (value: number) => string
  className?: string
}

// Keep the range as the only named form control. Its input path also preserves
// Base UI's snapping, cancellation, controlled state and commit notifications.
function NumericValue({
  label,
  commit,
  range,
  value,
  disabled,
  largeStep,
}: {
  label: string
  commit: (next: number) => void
  range: RefObject<HTMLInputElement | null>
  value: number
  disabled: boolean
  largeStep: number
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const update = useEffectEvent((next: number) => {
    if (next !== value) commit(next)
  })
  useEffect(() => {
    if (!draft?.trim() || disabled) return
    const timer = setTimeout(() => update(Number(draft)), 250)
    return () => clearTimeout(timer)
  }, [draft, disabled])

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={label + ' value'}
      value={draft ?? value}
      disabled={disabled}
      className="field-sizing-content min-w-6 max-w-full rounded-sm bg-transparent text-end tabular-nums outline-none hover:bg-soft focus:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:text-base"
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setDraft(event.currentTarget.value)}
      onBlur={(event) => {
        const text = event.currentTarget.value.trim()
        if (draft !== null && text && Number(text) !== value) commit(Number(text))
        setDraft(null)
      }}
      onKeyDown={(event) => {
        const input = range.current
        if (!input) return
        if (event.nativeEvent.isComposing) return
        const key = event.key
        if (key === 'Enter' || key === 'Escape') {
          event.preventDefault()
          event.currentTarget.blur()
        } else if (key === 'Home' || key === 'End' || key === 'ArrowUp' || key === 'ArrowDown') {
          event.preventDefault()
          const delta = event.shiftKey ? largeStep : Number(input.step)
          const base = Number(draft ?? value)
          const next = (Number.isFinite(base) ? base : value) + (key === 'ArrowUp' ? delta : -delta)
          commit(key === 'Home' ? Number(input.min) : key === 'End' ? Number(input.max) : next)
          setDraft(null)
        }
      }}
    />
  )
}

export function Slider({
  label,
  marks,
  min = 0,
  max = 100,
  step = 1,
  largeStep = 10 * step,
  showValue = true,
  formatValue,
  className,
  ...props
}: SliderProps) {
  const range = useRef<HTMLInputElement>(null)
  function commit(next: number) {
    const input = range.current
    if (!input || input.disabled || !Number.isFinite(next)) return
    input.valueAsNumber = next
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }

  const ticks =
    marks && max > min ? [...new Set(marks)].filter((mark) => mark >= min && mark <= max) : []
  return (
    <SliderPrimitive.Root<number>
      {...props}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      data-slot="slider"
      className={cn('group/slider min-w-0 data-disabled:opacity-(--opacity-disabled)', className)}
      // Pointer presses on the already focused thumb can retain a previous keyboard ring.
      onPointerDownCapture={(event) => event.currentTarget.setAttribute('data-pointer', '')}
      onKeyDownCapture={(event) => event.currentTarget.removeAttribute('data-pointer')}
      onBlurCapture={(event) => event.currentTarget.removeAttribute('data-pointer')}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 wrap-anywhere">
        <SliderPrimitive.Label className={typography.label}>{label}</SliderPrimitive.Label>
        {showValue && (
          <SliderPrimitive.Value
            className={cn(
              typography.description,
              'min-w-0 max-w-full text-muted-foreground tabular-nums',
            )}
          >
            {(_, values) =>
              formatValue ? (
                formatValue(values[0] ?? min)
              ) : (
                <NumericValue
                  label={label}
                  range={range}
                  commit={commit}
                  value={values[0] ?? min}
                  disabled={!!props.disabled}
                  largeStep={largeStep}
                />
              )
            }
          </SliderPrimitive.Value>
        )}
      </div>
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="mx-2.5 flex h-9 touch-pan-y cursor-pointer items-center select-none data-disabled:cursor-not-allowed data-dragging:cursor-grabbing pointer-coarse:h-11"
      >
        <SliderPrimitive.Track className="h-1 w-full rounded-full bg-(--switch-track) forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none">
          <SliderPrimitive.Indicator className="rounded-full bg-primary forced-colors:bg-[Highlight]" />
          {ticks.map((mark) => (
            <span
              key={mark}
              aria-hidden="true"
              data-slot="slider-mark"
              className="pointer-events-none absolute top-2.5 h-1 w-px -translate-x-1/2 bg-choice-edge rtl:translate-x-1/2 forced-colors:bg-[CanvasText]"
              style={{ insetInlineStart: `${((mark - min) / (max - min)) * 100}%` }}
            />
          ))}
          <SliderPrimitive.Thumb
            inputRef={range}
            data-slot="slider-thumb"
            getAriaValueText={formatValue ? (_, value) => formatValue(value) : undefined}
            className="size-5 rounded-full border-2 border-background bg-primary shadow-sm has-focus-visible:outline-2 group-data-pointer/slider:has-focus-visible:outline-none has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-safe:transition-transform motion-safe:duration-(--duration-indicator) motion-safe:ease-(--ease-emphasized) motion-safe:data-dragging:scale-110 forced-colors:border-[Canvas] forced-colors:bg-[Highlight] forced-colors:has-focus-visible:outline-[CanvasText]"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}
