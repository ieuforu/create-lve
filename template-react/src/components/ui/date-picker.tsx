import type { PopoverRootActions } from '@base-ui/react/popover'
import { useLayoutEffect, useRef, useState, type AriaAttributes } from 'react'

import { cn } from '#/lib/utils'
import { Button, IconButton } from './button'
import {
  day,
  dayKey,
  firstDay,
  lastDay,
  localToday,
  monthStart,
  moveDay,
  moveMonth,
  parseDay,
  weekStart,
} from './calendar'
import { controlSizes, fieldBase, fieldVariants } from './controlSizes'
import styles from './date-picker.module.css'
import { Icon } from './icon'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { typography } from './typography'

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const monthLabel = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export interface DatePickerProps extends Pick<AriaAttributes, 'aria-invalid' | 'aria-describedby'> {
  label: string
  /** Calendar dates use YYYY-MM-DD. An empty string clears the selection. */
  value?: string
  onValueChange: (value: string) => void
  min?: string
  max?: string
  name?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  triggerShowIcon?: boolean
}

export function DatePicker({
  label,
  value,
  onValueChange,
  min,
  max,
  name,
  id,
  placeholder = 'Select date',
  disabled,
  triggerShowIcon = true,
  ...aria
}: DatePickerProps) {
  const parsed = parseDay(value)
  const from = parseDay(min) ?? firstDay
  const to = parseDay(max) ?? lastDay
  const selected = parsed !== undefined && parsed >= from && parsed <= to ? parsed : undefined
  const unavailable = disabled || from > to
  const caption = selected === undefined ? placeholder : longDate.format(selected)
  const [cursor, setCursor] = useState(0)
  const [today, setToday] = useState(0)
  // Chromium can carry :focus-visible through Escape and a subsequent pointer reopen.
  const [pointer, setPointer] = useState(false)
  const modality = {
    'data-pointer': pointer ? '' : undefined,
    onPointerDownCapture: () => setPointer(true),
    onKeyDownCapture: () => setPointer(false),
  }
  const actions = useRef<PopoverRootActions>(null)
  const active = useRef<HTMLButtonElement>(null)

  function choose(time?: number) {
    actions.current?.close()
    onValueChange(time === undefined ? '' : dayKey(time))
  }

  return (
    <Popover
      key={unavailable ? 'off' : 'on'}
      actionsRef={actions}
      onOpenChange={(open) => {
        if (!open) return
        const now = localToday()
        setToday(now)
        setCursor(selected ?? now)
      }}
    >
      <PopoverTrigger
        {...aria}
        {...modality}
        onBlur={(event) => {
          if (!event.relatedTarget?.closest?.('[data-slot="popover-content"]')) setPointer(false)
        }}
        id={id}
        disabled={unavailable}
        data-slot="date-picker-trigger"
        aria-label={label + ', ' + caption}
        className={cn(
          fieldBase,
          fieldVariants.outline,
          controlSizes.default,
          'inline-flex cursor-pointer items-center justify-between gap-2 rounded-lg px-[calc(3*var(--spacing)-1px)] text-start tabular-nums transition-colors select-none focus-visible:outline-2 data-pointer:focus-visible:outline-none focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:focus-visible:outline-destructive',
          selected === undefined && 'text-muted-foreground',
        )}
      >
        <span className="min-w-0 wrap-anywhere">{caption}</span>
        {triggerShowIcon && (
          <Icon name="calendar" size={16} className="shrink-0 text-muted-foreground" />
        )}
      </PopoverTrigger>
      {name && (
        <input
          type="hidden"
          name={name}
          value={selected === undefined ? '' : value}
          disabled={unavailable}
        />
      )}
      <PopoverContent
        {...modality}
        aria-label={label}
        align="start"
        initialFocus={active}
        className={cn(styles.calendar, 'w-[min(18rem,100dvw-16px)] rounded-xl p-2 tabular-nums')}
      >
        <Calendar
          from={from}
          to={to}
          today={today}
          selected={selected}
          cursor={Math.min(to, Math.max(from, cursor))}
          setCursor={setCursor}
          active={active}
          choose={choose}
        />
      </PopoverContent>
    </Popover>
  )
}

interface CalendarProps {
  from: number
  to: number
  today: number
  selected?: number
  cursor: number
  setCursor: (time: number) => void
  active: React.RefObject<HTMLButtonElement | null>
  choose: (time?: number) => void
}

function Calendar({ from, to, today, selected, cursor, setCursor, active, choose }: CalendarProps) {
  const month = monthStart(cursor)
  const start = weekStart(month)
  const nextMonth = moveMonth(month, 1)
  const heading = monthLabel.format(cursor)
  const focusAfterMove = useRef(false)
  useLayoutEffect(() => {
    if (focusAfterMove.current) active.current?.focus()
    focusAfterMove.current = false
  }, [cursor, active])

  function changeMonth(delta: number) {
    const target = moveMonth(cursor, delta)
    // Keep focus in the popup when the boundary disables the pressed arrow.
    focusAfterMove.current = monthStart(target) === monthStart(delta < 0 ? from : to)
    setCursor(target)
  }

  return (
    <div dir="ltr" className="@container">
      <div className="flex items-center justify-between gap-1">
        <IconButton
          size="sm"
          aria-label="Previous month"
          disabled={month <= from}
          onClick={() => changeMonth(-1)}
        >
          <Icon name="chevronLeft" />
        </IconButton>
        <div
          aria-live="polite"
          className={cn(typography.label, 'text-center text-[min(.875rem,6dvw)] leading-snug')}
        >
          {heading}
        </div>
        <IconButton
          size="sm"
          aria-label="Next month"
          disabled={nextMonth > to}
          onClick={() => changeMonth(1)}
        >
          <Icon name="chevronRight" />
        </IconButton>
      </div>
      <table
        role="grid"
        aria-label={heading}
        className="w-full table-fixed text-center text-(length:--text-compact) leading-none"
      >
        <thead>
          <tr>
            {weekdays.map((name) => (
              <th
                key={name}
                scope="col"
                abbr={name}
                className={cn(
                  typography.caption,
                  'h-8 text-[min(.75rem,5dvw)] leading-none whitespace-nowrap text-muted-foreground',
                )}
              >
                {name[0]}
                <span className="@max-[12rem]:hidden">{name[1]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {weekdays.map((name, i) => {
                const time = start + (week * 7 + i) * day
                const current = time === cursor
                const chosen = time === selected
                const outside = time < month || time >= nextMonth
                if (time < firstDay || time > lastDay) return <td key={name} />
                return (
                  <td key={name} aria-selected={chosen}>
                    <button
                      type="button"
                      ref={current ? active : undefined}
                      data-date={dayKey(time)}
                      tabIndex={current ? 0 : -1}
                      disabled={time < from || time > to}
                      aria-current={time === today ? 'date' : undefined}
                      aria-label={longDate.format(time)}
                      className={cn(
                        'aspect-square w-9 max-w-full cursor-pointer rounded-full whitespace-nowrap text-(length:--text-compact) leading-none transition-colors disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled) focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none',
                        outside && 'text-muted-foreground',
                        time === today && 'inset-ring inset-ring-brand forced-colors:underline',
                        chosen
                          ? 'bg-primary font-medium text-primary-foreground focus-visible:outline-primary-foreground forced-colors:border'
                          : 'enabled:hover:bg-soft focus-visible:outline-ring',
                      )}
                      onClick={() => choose(time)}
                      onKeyDown={(event) => {
                        const next = moveDay(time, event.key, event.shiftKey)
                        if (next === undefined) return
                        event.preventDefault()
                        const target = Math.min(to, Math.max(from, next))
                        if (target === cursor) return
                        focusAfterMove.current = true
                        setCursor(target)
                      }}
                    >
                      {new Date(time).getUTCDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-border pt-2">
        <Button
          size="sm"
          variant="ghost"
          disabled={selected === undefined}
          onClick={() => choose()}
        >
          Clear
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={today < from || today > to}
          onClick={() => choose(today)}
        >
          Today
        </Button>
      </div>
    </div>
  )
}
