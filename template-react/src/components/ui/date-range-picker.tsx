import { day, dayKey, firstDay, lastDay, parseDay } from './calendar'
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

  const selection = parse(value)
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
