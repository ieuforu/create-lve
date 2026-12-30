import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { useLayoutEffect, useRef } from 'react'

import { cn } from '#/lib/utils'

export interface SegmentedControlProps {
  label: string
  options: readonly { value: string; label: string; disabled?: boolean }[]
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
  name?: string
  block?: boolean
  /** Arrow keys move focus. Use automatic for a radio field that changes on focus. */
  activation?: 'manual' | 'automatic'
}

// Intrinsic segments can differ in width. Observe every segment so loading
// fonts and changing a preceding label also reposition the indicator.
function useIndicator(
  index: number,
  options: SegmentedControlProps['options'],
  activation: SegmentedControlProps['activation'],
) {
  const indicator = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const thumb = indicator.current
    const track = thumb?.parentElement
    if (!thumb || !track) return
    const items = track.querySelectorAll<HTMLElement>('[data-slot="segment-item"]')
    const selected = items[index]
    if (!selected) return
    const measure = () => {
      const rect = selected.getBoundingClientRect()
      thumb.style.width = rect.width + 'px'
      thumb.style.transform = `translateX(${rect.left - track.getBoundingClientRect().left}px)`
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [index, options, activation])
  return indicator
}

export function SegmentedControl({
  label,
  options,
  value,
  onValueChange,
  disabled,
  name,
  block,
  activation = 'manual',
}: SegmentedControlProps) {
  const index = options.findIndex((option) => option.value === value)
  const indicator = useIndicator(index, options, activation)
  const group = {
    'aria-label': label,
    'data-slot': 'segmented-control',
    disabled,
    className: cn(
      'min-w-0 max-w-full overflow-x-auto [scrollbar-width:none] scroll-px-0.5 rounded-full bg-(--segment-track) p-0.5 forced-colors:border',
      block ? 'w-full' : 'w-fit',
    ),
  }
  const track = (
    <div
      className={cn(
        'relative grid min-w-full w-max grid-flow-col gap-0.5',
        block && 'auto-cols-fr',
      )}
    >
      {index >= 0 && (
        <span
          ref={indicator}
          data-slot="segment-indicator"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-(--segment-thumb) shadow-[0_1px_4px_-1px_#0003] motion-safe:transition-[transform,width] motion-safe:duration-(--duration-indicator) motion-safe:ease-(--ease-emphasized) forced-colors:border-2"
        />
      )}
      {options.map(({ value, label, disabled }) => {
        const item = {
          'data-slot': 'segment-item',
          value,
          disabled,
          className:
            'relative inline-flex min-h-[calc(var(--control-md)-var(--spacing))] cursor-pointer items-center justify-center rounded-full px-4 py-0.5 text-sm font-semibold tracking-normal whitespace-nowrap text-muted-foreground select-none pointer-coarse:min-w-11 motion-safe:transition-colors not-data-disabled:hover:text-foreground not-data-disabled:not-data-checked:not-data-pressed:hover:bg-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-checked:text-foreground data-pressed:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled)',
        }
        return activation === 'manual' ? (
          <Toggle key={value} {...item}>
            {label}
          </Toggle>
        ) : (
          <Radio.Root key={value} {...item}>
            {label}
          </Radio.Root>
        )
      })}
    </div>
  )
  if (activation === 'automatic') {
    return (
      <RadioGroup {...group} value={value} onValueChange={onValueChange} name={name}>
        {track}
      </RadioGroup>
    )
  }
  return (
    <ToggleGroup
      {...group}
      loopFocus={false}
      value={[value]}
      onValueChange={([next]) => {
        if (next !== undefined) onValueChange(next)
      }}
    >
      {track}
      {name && index >= 0 && (
        <input
          type="hidden"
          name={name}
          value={value}
          disabled={disabled || options[index]?.disabled}
        />
      )}
    </ToggleGroup>
  )
}
