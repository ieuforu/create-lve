import { createSignal } from 'solid-js'
import { Checkbox, Switch, Radio, SegmentedControl, Slider } from 'emspace'

function Checks(props) {
  const [mixed, setMixed] = createSignal('indeterminate')
  return (
    <form>
      <label>
        <Checkbox
          name="export"
          value="yes"
          onChange={(event) => props.record(event.currentTarget.checked)}
        />
        Export
      </label>
      <label>
        <Checkbox
          name="access"
          value="yes"
          checked={mixed() === true}
          indeterminate={mixed() === 'indeterminate'}
          onChange={(event) => {
            const checked = event.currentTarget.checked
            props.record(checked)
            setMixed(checked)
          }}
        />
        Access
      </label>
      <label>
        <Checkbox name="locked" value="yes" disabled checked />
        Locked
      </label>
    </form>
  )
}

function Switches(props) {
  return (
    <form>
      <label>
        <Switch
          name="updates"
          value="yes"
          onChange={(event) => props.record(event.currentTarget.checked)}
        />
        Updates
      </label>
    </form>
  )
}

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week', disabled: true },
  { value: 'month', label: 'Month' },
]

function Radios(props) {
  return (
    <form>
      <div role="radiogroup" aria-label="Mode">
        {options.map((item) => (
          <label>
            <Radio
              name="mode"
              value={item.value}
              checked={item.value === 'day'}
              disabled={item.disabled}
              onChange={(event) => props.record(event.currentTarget.value)}
            />
            {item.label}
          </label>
        ))}
      </div>
    </form>
  )
}

function Segments(props) {
  const [period, setPeriod] = createSignal('day')
  return (
    <SegmentedControl
      label="Period"
      value={period()}
      onValueChange={(value) => {
        setPeriod(value)
        props.record(value)
      }}
      options={options}
    />
  )
}

function Levels(props) {
  const [level, setLevel] = createSignal(50)
  return (
    <Slider
      aria-label="Level"
      min={0}
      max={100}
      step={5}
      value={level()}
      onInput={(event) => {
        const value = event.currentTarget.valueAsNumber
        setLevel(value)
        props.record(value)
      }}
    />
  )
}

export const fixtures = {
  checks: Checks,
  switches: Switches,
  radios: Radios,
  segments: Segments,
  levels: Levels,
}
