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
import { SelectIndicator } from './selectIndicator'
import { typography } from './typography'

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: '2-digit',
  timeZone: 'UTC',
})

export function dateCaption(start: number, end = start) {
  const first = shortDate.format(start)
  return start === end ? first : first + ' - ' + shortDate.format(end)
}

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
  /** Show a separate reset action next to a selected date. */
  clearable?: boolean
  clearLabel?: string
}

export function DatePicker({
  value,
  onValueChange,
  min,
  max,
  placeholder = 'Select date',
  ...props
}: DatePickerProps) {
  const parsed = parseDay(value)
  const from = parseDay(min) ?? firstDay
  const to = parseDay(max) ?? lastDay
  const selected = parsed !== undefined && parsed >= from && parsed <= to ? parsed : undefined
  return (
    <CalendarField
      {...props}
      from={from}
      to={to}
      selected={selected}
      caption={selected === undefined ? placeholder : dateCaption(selected)}
      dateLabel={selected === undefined ? undefined : longDate.format(selected)}
      onSelect={(time) => onValueChange(time === undefined ? '' : dayKey(time))}
    />
  )
}

interface FieldProps extends Omit<
  DatePickerProps,
  'value' | 'onValueChange' | 'min' | 'max' | 'placeholder'
> {
  from: number
  to: number
  selected?: number
  caption: string
  dateLabel?: string
  onSelect: (start?: number, end?: number) => void
  range?: {
    end?: number
    span: number
    allowReverse: boolean
    closeOnSelect: boolean
    shortcuts?: { label: string; dates?: { start: number; end: number } }[]
  }
}

export function CalendarField({
  label,
  name,
  id,
  disabled,
  triggerShowIcon = true,
  clearable = false,
  clearLabel = 'Clear current value',
  from,
  to,
  selected,
  caption,
  dateLabel = caption,
  onSelect,
  range,
  ...aria
}: FieldProps) {
  const unavailable = disabled || from > to
  const [draft, setDraft] = useState<number>()
  const anchor = draft !== undefined && draft >= from && draft <= to ? draft : undefined
  const lower =
    range?.allowReverse && anchor !== undefined ? Math.max(from, anchor - range.span) : from
  const upper = range && anchor !== undefined ? Math.min(to, anchor + range.span) : to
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

  function commit(start?: number, end?: number, cursorDate = start) {
    if (!range || range.closeOnSelect || start === undefined) {
      actions.current?.close()
    } else {
      setDraft(undefined)
      // Keep the active day under the last interaction, including cross-month ranges.
      setCursor(cursorDate ?? start)
    }
    onSelect(start, end)
  }

  function choose(time: number) {
    if (!range) return commit(time)
    if (anchor !== undefined && (range.allowReverse || time >= anchor))
      return commit(Math.min(anchor, time), Math.max(anchor, time), time)
    setDraft(time)
    setCursor(time)
  }

  const showClear = clearable && !unavailable && selected !== undefined
  const trigger = (
    <PopoverTrigger
      {...aria}
      {...modality}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
        if (event.key === 'Enter') {
          event.preventDefault()
          event.preventBaseUIHandler()
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        if (!event.repeat && event.currentTarget.getAttribute('aria-expanded') !== 'true')
          event.currentTarget.click()
      }}
      onBlur={(event) => {
        if (!event.relatedTarget?.closest?.('[data-slot="popover-content"]')) setPointer(false)
      }}
      id={id}
      disabled={unavailable}
      data-slot={range ? 'date-range-picker-trigger' : 'date-picker-trigger'}
      aria-label={label + ', ' + dateLabel}
      className={cn(
        fieldBase,
        fieldVariants.outline,
        controlSizes.default,
        'group/select inline-flex cursor-pointer items-center gap-2 rounded-full ps-[calc(4*var(--spacing)-1px)] pe-[calc(3.5*var(--spacing)-1px)] text-start font-medium tabular-nums transition-colors select-none focus-visible:outline-2 data-pointer:focus-visible:outline-none focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:focus-visible:outline-input-invalid',
        selected === undefined && 'text-muted-foreground',
      )}
    >
      {triggerShowIcon && <Icon name="calendar" size={18} className="-ms-1 shrink-0" />}
      <span className={cn('min-w-0 flex-1 wrap-anywhere', showClear && 'pe-6')}>{caption}</span>
      <SelectIndicator />
    </PopoverTrigger>
  )

  return (
    <Popover
      key={unavailable ? 'off' : 'on'}
      actionsRef={actions}
      onOpenChange={(open) => {
        if (!open) return
        const now = localToday()
        setDraft(undefined)
        setToday(now)
        setCursor(selected ?? now)
      }}
    >
      {clearable ? (
        <span className="relative inline-flex w-full min-w-0 items-center">
          {trigger}
          {showClear && (
            <IconButton
              type="button"
              size="sm"
              aria-label={clearLabel}
              className="absolute end-6 size-6 text-muted-foreground"
              onClick={(event) => {
                const opener = event.currentTarget.previousElementSibling
                if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
                commit()
              }}
            >
              <Icon name="close" size={15} />
            </IconButton>
          )}
        </span>
      ) : (
        trigger
      )}
      {name && (
        <input
          type="hidden"
          disabled={unavailable}
          name={name}
          value={selected === undefined ? '' : dayKey(selected)}
        />
      )}
      {name && range && (
        <input
          type="hidden"
          disabled={unavailable}
          name={name}
          value={range.end === undefined ? '' : dayKey(range.end)}
        />
      )}
      <PopoverContent
        {...modality}
        aria-label={label}
        align="center"
        initialFocus={active}
        finalFocus={!pointer}
        className={cn(
          styles.calendar,
          'w-[min(14.625rem,100dvw-16px)] rounded-lg px-3 pt-2.5 pb-3 tabular-nums',
        )}
      >
        <Calendar
          from={lower}
          to={upper}
          today={today}
          showFooter={!!range || !clearable || (today >= lower && today <= upper)}
          selected={selected}
          range={range}
          anchor={anchor}
          cursor={Math.min(upper, Math.max(lower, cursor))}
          setCursor={setCursor}
          active={active}
          choose={choose}
          commit={commit}
        />
      </PopoverContent>
    </Popover>
  )
}

interface CalendarProps {
  from: number
  to: number
  today: number
  showFooter: boolean
  selected?: number
  cursor: number
  setCursor: (time: number) => void
  active: React.RefObject<HTMLButtonElement | null>
  choose: (time: number) => void
  commit: FieldProps['onSelect']
  range?: FieldProps['range']
  anchor?: number
}

function Calendar({
  from,
  to,
  today,
  showFooter,
  selected,
  cursor,
  setCursor,
  active,
  choose,
  commit,
  range,
  anchor,
}: CalendarProps) {
  const [hover, setHover] = useState<number>()
  const preview = hover !== undefined && hover >= from && hover <= to ? hover : cursor
  const low =
    anchor === undefined ? selected : range?.allowReverse ? Math.min(anchor, preview) : anchor
  const high = anchor === undefined ? (range?.end ?? selected) : Math.max(anchor, preview)
  const month = monthStart(cursor)
  const start = weekStart(month)
  const nextMonth = moveMonth(month, 1)
  const weeks = Math.ceil((nextMonth - start) / (7 * day))
  const heading = monthLabel.format(cursor)
  const focusAfterMove = useRef(false)
  useLayoutEffect(() => {
    if (focusAfterMove.current) active.current?.focus()
    focusAfterMove.current = false
  }, [cursor, active, anchor])

  function changeMonth(delta: number) {
    const target = moveMonth(cursor, delta)
    // Keep focus in the popup when the boundary disables the pressed arrow.
    focusAfterMove.current = monthStart(target) === monthStart(delta < 0 ? from : to)
    setCursor(target)
  }

  return (
    <div dir="ltr" className="@container">
      <div className="-mx-0.5 mb-1.5 flex min-h-7 items-center justify-between gap-1">
        <IconButton
          size="sm"
          aria-label="Previous month"
          className="data-disabled:text-foreground"
          disabled={month <= from}
          onClick={() => changeMonth(-1)}
        >
          <Icon name="chevronLeft" />
        </IconButton>
        <div
          aria-live="polite"
          className="text-center text-(length:--text-compact) leading-snug font-semibold"
        >
          {heading}
        </div>
        <IconButton
          size="sm"
          aria-label="Next month"
          className="data-disabled:text-foreground"
          disabled={nextMonth > to}
          onClick={() => changeMonth(1)}
        >
          <Icon name="chevronRight" />
        </IconButton>
      </div>
      <table
        role="grid"
        aria-label={heading}
        aria-multiselectable={range ? true : undefined}
        onPointerLeave={() => setHover(undefined)}
        onKeyDownCapture={() => setHover(undefined)}
        className="w-full table-fixed text-center leading-none"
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
                  'h-8 pb-0.5 text-[min(.75rem,5dvw)] leading-none tracking-normal whitespace-nowrap text-muted-foreground',
                )}
              >
                {name[0]}
                <span className="@max-[12rem]:hidden">{name[1]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, week) => (
            <tr key={week}>
              {weekdays.map((name, i) => {
                const time = start + (week * 7 + i) * day
                const current = time === cursor
                const chosen = time === low || time === high
                const inside =
                  low !== undefined && high !== undefined && time >= low && time <= high
                const blocked = time < from || time > to
                if (time < month || time >= nextMonth) return <td key={name} />
                return (
                  <td
                    key={name}
                    aria-selected={anchor === undefined ? inside : time === anchor}
                    className={cn(
                      inside && low !== high && 'bg-soft forced-colors:underline',
                      time === low && 'rounded-l-full',
                      time === high && 'rounded-r-full',
                    )}
                  >
                    <button
                      type="button"
                      ref={current ? active : undefined}
                      data-date={dayKey(time)}
                      tabIndex={current ? 0 : -1}
                      disabled={blocked}
                      aria-current={time === today ? 'date' : undefined}
                      aria-label={longDate.format(time)}
                      className={cn(
                        'relative block aspect-square w-full cursor-pointer rounded-full whitespace-nowrap text-[min(.875rem,6dvw)] leading-none transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none',
                        time === today &&
                          'after:absolute after:bottom-[10%] after:left-1/2 after:size-[3px] after:-translate-x-1/2 after:rounded-full after:bg-current forced-colors:underline',
                        chosen
                          ? 'bg-foreground text-primary-foreground focus-visible:outline-primary-foreground forced-colors:border'
                          : 'enabled:hover:inset-ring enabled:hover:inset-ring-foreground focus-visible:outline-ring',
                      )}
                      onPointerEnter={
                        anchor === undefined
                          ? undefined
                          : (event) => {
                              if (event.pointerType !== 'touch')
                                setHover(blocked ? undefined : time)
                            }
                      }
                      onClick={() => {
                        if (range) {
                          focusAfterMove.current = true
                          setHover(undefined)
                        }
                        choose(time)
                      }}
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
      {!!range?.shortcuts?.length && (
        <div className="flex flex-wrap items-center gap-1 pt-1">
          {range.shortcuts.map(({ label, dates }) => (
            <Button
              key={label}
              size="sm"
              variant="secondary"
              disabled={!dates}
              aria-pressed={!!dates && dates.start === selected && dates.end === range.end}
              onClick={() => dates && commit(dates.start, dates.end)}
            >
              {label}
            </Button>
          ))}
        </div>
      )}
      {showFooter && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-border pt-2">
          <Button
            size="sm"
            variant="ghost"
            disabled={selected === undefined && anchor === undefined}
            onClick={() => commit()}
          >
            Clear
          </Button>
          {range ? (
            <span
              role="status"
              className="px-2 text-(length:--text-compact) leading-snug text-muted-foreground"
            >
              {anchor === undefined ? 'Choose start' : 'Choose end'}
            </span>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              disabled={today < from || today > to}
              onClick={() => choose(today)}
            >
              Today
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
