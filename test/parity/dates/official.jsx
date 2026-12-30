import { useState } from 'react'
import { DateTime } from 'luxon'
import { DatePicker } from '@openai/apps-sdk-ui/components/DatePicker'
import { DateRangePicker } from '@openai/apps-sdk-ui/components/DateRangePicker'

const date = DateTime.fromISO
// Luxon intervals exclude their upper instant. Use the end of the last civil day.
const bounds = { min: date('2024-01-20'), max: date('2024-03-20').endOf('day') }

function Due({ record }) {
  const [value, set] = useState(() => date('2024-01-31'))
  return (
    <DatePicker
      {...bounds}
      id="due"
      value={value}
      clearable
      onChange={(next) => {
        set(next)
        record(next?.toISODate() ?? null)
      }}
    />
  )
}
function Period({ record }) {
  const [value, set] = useState(() => [date('2024-02-20'), date('2024-02-24')])
  return (
    <DateRangePicker
      {...bounds}
      value={value}
      maxRangeDays={7}
      shortcuts={[
        { label: 'Leap week', getDateRange: () => [date('2024-02-23'), date('2024-02-29')] },
      ]}
      onChange={(next) => {
        set(next)
        record(next?.map((day) => day.toISODate()) ?? null)
      }}
    />
  )
}
export const fixtures = { due: Due, period: Period }
