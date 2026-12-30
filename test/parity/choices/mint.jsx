import { useState } from 'react'
import { Checkbox } from '#/components/ui/checkbox'
import { Switch } from '#/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'
import { SegmentedControl } from '#/components/ui/segmented-control'
import { Slider } from '#/components/ui/slider'

function Checks({ record }) {
  const [mixed, setMixed] = useState('indeterminate')
  return (
    <form>
      <label>
        <Checkbox name="export" value="yes" onCheckedChange={(value) => record(value)} />
        Export
      </label>
      <label>
        <Checkbox
          name="access"
          value="yes"
          checked={mixed === true}
          indeterminate={mixed === 'indeterminate'}
          onCheckedChange={(value) => {
            record(value)
            setMixed(value)
          }}
        />
        Access
      </label>
      <label>
        <Checkbox name="locked" value="yes" disabled defaultChecked />
        Locked
      </label>
    </form>
  )
}

function Switches({ record }) {
  return (
    <form>
      <label>
        <Switch name="updates" value="yes" onCheckedChange={(value) => record(value)} />
        Updates
      </label>
    </form>
  )
}

function Radios({ record }) {
  return (
    <form>
      <RadioGroup
        orientation="horizontal"
        name="mode"
        aria-label="Mode"
        defaultValue="day"
        onValueChange={(value) => record(value)}
      >
        <label>
          <RadioGroupItem value="day" />
          Day
        </label>
        <label>
          <RadioGroupItem value="week" disabled />
          Week
        </label>
        <label>
          <RadioGroupItem value="month" />
          Month
        </label>
      </RadioGroup>
    </form>
  )
}

function Segments({ record }) {
  const [period, setPeriod] = useState('day')
  return (
    <SegmentedControl
      label="Period"
      value={period}
      onValueChange={(value) => {
        setPeriod(value)
        record(value)
      }}
      options={[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week', disabled: true },
        { value: 'month', label: 'Month' },
      ]}
    />
  )
}

function Levels({ record }) {
  const [level, setLevel] = useState(50)
  return (
    <Slider
      label="Level"
      min={0}
      max={100}
      step={5}
      value={level}
      onValueChange={(value) => {
        setLevel(value)
        record(value)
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
