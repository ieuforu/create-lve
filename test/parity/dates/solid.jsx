import { createSignal } from 'solid-js'
import { DatePicker, DateRangePicker } from 'emspace'

const bounds = { min: '2024-01-20', max: '2024-03-20' }

function Due(props) {
  const [value, setValue] = createSignal('2024-01-31')
  return (
    <DatePicker
      {...bounds}
      label="Due"
      id="due"
      value={value()}
      clearable
      clearLabel="Clear current value"
      onValueChange={(next) => {
        setValue(next)
        props.record(next || null)
      }}
    />
  )
}

function Period(props) {
  const [value, setValue] = createSignal({ start: '2024-02-20', end: '2024-02-24' })
  return (
    <DateRangePicker
      {...bounds}
      label="Period"
      value={value()}
      maxRangeDays={7}
      shortcuts={[{ label: 'Leap week', start: '2024-02-23', end: '2024-02-29' }]}
      onValueChange={(next) => {
        setValue(next)
        props.record(next ? [next.start, next.end] : null)
      }}
    />
  )
}

export const fixtures = { due: Due, period: Period }
