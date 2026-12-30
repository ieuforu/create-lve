import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

export interface SegmentOption {
  value: string
  /** Always used as the accessible name, including when the icon is shown alone. */
  label: string
  icon?: ReactNode
  iconOnly?: boolean
  disabled?: boolean
}

export interface SegmentedControlProps {
  label: string
  options: readonly SegmentOption[]
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
  name?: string
  block?: boolean
  size?: 'sm' | 'default' | 'lg'
  pill?: boolean
  /** Arrow keys move focus. Use automatic for a radio field that changes on focus. */
  activation?: 'manual' | 'automatic'
}

// Scroll only the track, never an enclosing page or modal. Physical deltas also work in RTL.
function reveal(viewport: HTMLElement, item: HTMLElement, smooth: boolean) {
  if (viewport.scrollWidth <= viewport.clientWidth) return
  const box = viewport.getBoundingClientRect()
  const rect = item.getBoundingClientRect()
  if (rect.left >= box.left + 1 && rect.right <= box.right - 1) return
  viewport.scrollBy({
    left: (rect.left + rect.right - box.left - box.right) / 2,
    behavior:
      smooth && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
        ? 'smooth'
        : 'instant',
  })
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
    const viewport = track?.parentElement
    if (!thumb || !track || !viewport) return
    const items = track.querySelectorAll<HTMLElement>('[data-slot="segment-item"]')
    const selected = items[index]
    if (!selected) return
    const measure = () => {
      const rect = selected.getBoundingClientRect()
      thumb.style.width = rect.width + 'px'
      thumb.style.transform = `translateX(${rect.left - track.getBoundingClientRect().left}px)`
    }
    const mounted = !!thumb.style.width
    // On first paint the thumb belongs to the selected item, not the first item.
    if (!mounted) thumb.style.transition = 'none'
    measure()
    if (!mounted) {
      void thumb.offsetWidth
      thumb.style.removeProperty('transition')
    }
    reveal(viewport, selected, mounted)
    if (typeof ResizeObserver === 'undefined') return
    let initial = true
    const observer = new ResizeObserver(() => {
      measure()
      if (!initial) {
        const focused = track.querySelector<HTMLElement>('[data-slot="segment-item"]:focus')
        reveal(viewport, focused ?? selected, false)
      }
      initial = false
    })
    observer.observe(viewport)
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
  size = 'default',
  pill = true,
  activation = 'manual',
}: SegmentedControlProps) {
  const index = options.findIndex((option) => option.value === value)
  const indicator = useIndicator(index, options, activation)
  const group = {
    'aria-label': label,
    'data-slot': 'segmented-control',
    disabled,
    className: cn(
      'grid grid-cols-1 min-w-0 max-w-full overflow-x-auto [scrollbar-width:none] scroll-px-0.5 overscroll-x-contain bg-(--segment-track) p-0.5 forced-colors:border',
      pill ? 'rounded-full' : 'rounded-md',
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
          className={cn(
            pill ? 'rounded-full' : 'rounded-[calc(var(--radius-md)-0.5*var(--spacing))]',
            'pointer-events-none absolute inset-y-0 left-0 bg-(--segment-thumb) shadow-[0_1px_4px_-1px_#0003] motion-safe:transition-[transform,width] motion-safe:duration-(--duration-indicator) motion-safe:ease-(--ease-emphasized) forced-colors:border-2',
          )}
        />
      )}
      {options.map(({ value, label, disabled, icon, iconOnly }) => {
        const hideText = iconOnly && !!icon
        const content = (
          <>
            {icon && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 [&>svg:not([data-no-autosize])]:size-4"
              >
                {icon}
              </span>
            )}
            {!hideText && label}
          </>
        )
        const item = {
          'data-slot': 'segment-item',
          value,
          disabled,
          'aria-label': hideText ? label : undefined,
          className: cn(
            pill ? 'rounded-full' : 'rounded-[calc(var(--radius-md)-0.5*var(--spacing))]',
            {
              sm: 'min-h-[calc(var(--control-sm)-var(--spacing))]',
              default: 'min-h-[calc(var(--control-md)-var(--spacing))]',
              lg: 'min-h-[calc(var(--control-lg)-var(--spacing))]',
            }[size],
            hideText ? 'px-2' : size === 'sm' || !pill ? 'px-3' : 'px-4',
            'relative inline-flex cursor-pointer items-center justify-center gap-1.5 py-0.5 text-sm font-semibold tracking-normal whitespace-nowrap text-muted-foreground select-none pointer-coarse:min-w-11 motion-safe:transition-colors not-data-disabled:hover:text-foreground not-data-disabled:not-data-checked:not-data-pressed:hover:bg-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-checked:text-foreground data-pressed:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled)',
          ),
        }
        return activation === 'manual' ? (
          <Toggle key={value} {...item}>
            {content}
          </Toggle>
        ) : (
          <Radio.Root key={value} {...item}>
            {content}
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
