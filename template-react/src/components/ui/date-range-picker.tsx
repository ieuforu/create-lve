import { day, dayKey, firstDay, lastDay, monthStart, moveMonth, parseDay } from './calendar'
import { CalendarField, dateCaption, type DatePickerProps } from './date-picker'

export interface DateRange {
  start: string
  end: string
}

export interface DateRangePickerProps extends Omit<DatePickerProps, 'value' | 'onValueChange'> {
  value?: DateRange
  onValueChange: (value: DateRange | undefined) => void
  /** Maximum number of calendar days, including both endpoints. */
  maxRangeDays?: number
  /** Accept an earlier second date as a complete interval instead of restarting the draft. */
  allowReverse?: boolean
  /** Dismiss the calendar after choosing a range or shortcut. */
  closeOnSelect?: boolean
  /** Step through entire months directly from the trigger, clipped to min and max. */
  triggerStepperUnit?: 'month'
  shortcuts?: readonly (DateRange & { label: string })[]
}

const dates = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function DateRangePicker({
  value,
  onValueChange,
  min,
  max,
  maxRangeDays,
  allowReverse = false,
  closeOnSelect = false,
  triggerStepperUnit,
  shortcuts,
  placeholder = 'Select dates',
  ...props
}: DateRangePickerProps) {
  const from = parseDay(min) ?? firstDay
  const to = parseDay(max) ?? lastDay
  const span = maxRangeDays && maxRangeDays >= 1 ? (Math.floor(maxRangeDays) - 1) * day : Infinity

  function parse(range?: DateRange) {
    const start = parseDay(range?.start)
    const end = parseDay(range?.end)
    if (
      start === undefined ||
      end === undefined ||
      start < from ||
      end > to ||
      start > end ||
      end - start > span
    )
      return
    return { start, end }
  }

  function monthRange(month: number) {
    const start = Math.max(from, month)
    const end = Math.min(to, moveMonth(month, 1) - day)
    if (start <= end && end - start <= span) return { start, end }
  }

  const selection = parse(value)
  const month = triggerStepperUnit && selection ? monthStart(selection.start) : undefined
  const fullMonth = month !== undefined ? monthRange(month) : undefined
  const stepper =
    month !== undefined &&
    fullMonth &&
    selection &&
    selection.start === fullMonth.start &&
    selection.end === fullMonth.end
      ? { previous: monthRange(moveMonth(month, -1)), next: monthRange(moveMonth(month, 1)) }
      : undefined
  const presets = shortcuts?.map((item) => ({ label: item.label, dates: parse(item) }))
  const selectedPreset =
    selection &&
    presets?.find(
      (item) => item.dates?.start === selection.start && item.dates.end === selection.end,
    )
  return (
    <CalendarField
      {...props}
      from={from}
      to={to}
      selected={selection?.start}
      caption={
        selectedPreset?.label ??
        (selection ? dateCaption(selection.start, selection.end) : placeholder)
      }
      dateLabel={
        selectedPreset?.label ??
        (selection ? dates.formatRange(selection.start, selection.end) : placeholder)
      }
      range={{
        end: selection?.end,
        span,
        allowReverse,
        closeOnSelect,
        shortcuts: presets,
        stepper,
      }}
      onSelect={(start, end) =>
        onValueChange(
          start !== undefined && end !== undefined
            ? { start: dayKey(start), end: dayKey(end) }
            : undefined,
        )
      }
    />
  )
}
