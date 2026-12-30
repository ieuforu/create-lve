import { useState } from 'react'
import { DatePicker } from '#/components/ui/date-picker'
import { DateRangePicker } from '#/components/ui/date-range-picker'

const bounds = { min: '2024-01-20', max: '2024-03-20' }

function Due({ record }) {
  const [value, set] = useState('2024-01-31')
  return (
    <DatePicker
      {...bounds}
      label="Due"
      id="due"
      value={value}
      clearable
      onValueChange={(next) => {
        set(next)
        record(next || null)
      }}
    />
  )
}
function Period({ record }) {
  const [value, set] = useState({ start: '2024-02-20', end: '2024-02-24' })
  return (
    <DateRangePicker
      {...bounds}
      label="Period"
      value={value}
      maxRangeDays={7}
      shortcuts={[{ label: 'Leap week', start: '2024-02-23', end: '2024-02-29' }]}
      onValueChange={(next) => {
        set(next)
        record(next ? [next.start, next.end] : null)
      }}
    />
  )
}
export const fixtures = { due: Due, period: Period }
