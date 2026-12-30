import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { cn } from '#/lib/utils'
import { IconButton } from './button'
import { Icon } from './icon'
import { typography } from './typography'

export interface SliderMark {
  value: number
  label: string
}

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
  marks?: readonly (number | SliderMark)[]
  unit?: string
  prefixUnit?: string
  resetValue?: number
  resetTooltip?: string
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
  units,
}: {
  label: string
  commit: (next: number) => void
  range: RefObject<HTMLInputElement | null>
  value: number
  disabled: boolean
  largeStep: number
  units: string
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
      aria-description={units || undefined}
      value={draft ?? value}
      disabled={disabled}
      className="field-sizing-content min-w-[1ch] max-w-full bg-transparent text-(length:--text-compact)/5 text-end text-foreground tabular-nums outline-none pointer-coarse:text-base"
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

// Keep labels inside the control. Hide the row if labels would overlap,
// but keep measuring intrinsic widths so a wider viewport brings it back.
function MarkLabels({ marks, min, max }: { marks: SliderMark[]; min: number; max: number }) {
  const row = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = row.current
    if (!el) return
    const labels = Array.from(el.querySelectorAll('span'))
    const position = () => {
      const width = el.clientWidth
      const sizes = labels.map((node) => node.getBoundingClientRect().width)
      let end = -16
      let fits = true
      labels.forEach((node, i) => {
        const center = width * ((Number(node.dataset.value) - min) / (max - min))
        const size = sizes[i]!
        const left = Math.max(0, Math.min(center - size / 2, width - size))
        if (left < end + 16 || size > width) fits = false
        end = left + size
        node.style.insetInlineStart = left + 'px'
      })
      el.style.visibility = fits ? 'visible' : 'hidden'
      el.style.height = fits ? '' : '0'
    }
    position()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(position)
    observer.observe(el)
    labels.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [marks, min, max])
  return (
    <div
      ref={row}
      aria-hidden="true"
      className="relative mx-2.5 h-5 overflow-clip text-xs/5 text-muted-foreground"
    >
      {marks.map(({ value, label }) => (
        <span key={value} data-value={value} className="absolute whitespace-nowrap">
          {label}
        </span>
      ))}
    </div>
  )
}

export function Slider({
  label,
  marks,
  unit,
  prefixUnit,
  resetValue,
  resetTooltip = 'Reset to default',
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

  const ticks = new Map<number, string>()
  if (max > min)
    for (const mark of marks ?? []) {
      const { value, label } = typeof mark === 'number' ? { value: mark, label: '' } : mark
      if (value >= min && value <= max) ticks.set(value, label)
    }
  const labels = Array.from(ticks, ([value, label]) => ({ value, label }))
    .filter((mark) => mark.label)
    .sort((a, b) => a.value - b.value)
  const describe = (value: number) => {
    const text =
      formatValue?.(value) ??
      [prefixUnit, value, unit].filter((part) => part !== undefined).join(' ')
    return ticks.get(value) ? text + ', ' + ticks.get(value) : text
  }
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
        {(showValue || resetValue !== undefined) && (
          <SliderPrimitive.Value
            className={cn(
              typography.description,
              'inline-flex items-center gap-1 min-w-0 max-w-full text-muted-foreground tabular-nums',
            )}
          >
            {(_, [value = min]) => (
              <>
                {resetValue !== undefined && (
                  <IconButton
                    size="sm"
                    type="button"
                    title={resetTooltip}
                    aria-label={resetTooltip}
                    disabled={props.disabled}
                    className={value === resetValue || props.disabled ? 'invisible' : undefined}
                    onClick={() => {
                      range.current?.focus({ preventScroll: true })
                      commit(resetValue)
                    }}
                  >
                    <Icon name="rotateCcw" size={14} />
                  </IconButton>
                )}
                {showValue &&
                  (formatValue ? (
                    formatValue(value)
                  ) : (
                    <label className="inline-flex min-w-0 max-w-full cursor-text items-baseline gap-0.5 rounded-sm px-1 text-xs text-muted-foreground group-hover/slider:inset-ring group-hover/slider:inset-ring-input focus-within:inset-ring focus-within:inset-ring-input-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
                      {prefixUnit && <span className="select-none">{prefixUnit}</span>}
                      <NumericValue
                        label={label}
                        range={range}
                        commit={commit}
                        value={value}
                        units={[prefixUnit, unit].filter(Boolean).join(' ')}
                        disabled={!!props.disabled}
                        largeStep={largeStep}
                      />
                      {unit && <span className="select-none">{unit}</span>}
                    </label>
                  ))}
              </>
            )}
          </SliderPrimitive.Value>
        )}
      </div>
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="mx-2.5 flex h-9 touch-pan-y cursor-pointer items-center select-none data-disabled:cursor-not-allowed data-dragging:cursor-grabbing pointer-coarse:h-11"
      >
        <SliderPrimitive.Track className="h-1 w-full rounded-full bg-(--switch-track) forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none">
          <SliderPrimitive.Indicator className="rounded-full bg-primary forced-colors:bg-[Highlight]" />
          {Array.from(ticks.keys(), (mark) => (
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
            getAriaValueText={
              formatValue || unit || prefixUnit || labels.length
                ? (_, value) => describe(value)
                : undefined
            }
            className="grid size-6 cursor-grab place-items-center rounded-full before:size-3.5 before:rounded-full before:border-2 before:border-primary before:bg-card has-focus-visible:outline-2 group-data-pointer/slider:has-focus-visible:outline-none has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-safe:before:transition-transform motion-safe:before:duration-(--duration-indicator) motion-safe:before:ease-(--ease-emphasized) motion-safe:data-dragging:before:scale-110 data-disabled:cursor-not-allowed forced-colors:before:border-[Highlight] forced-colors:before:bg-[Canvas] forced-colors:has-focus-visible:outline-[CanvasText]"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
      {labels.length > 0 && <MarkLabels marks={labels} min={min} max={max} />}
    </SliderPrimitive.Root>
  )
}
