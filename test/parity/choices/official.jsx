import { useState } from 'react'
import { Checkbox } from '@openai/apps-sdk-ui/components/Checkbox'
import { Switch } from '@openai/apps-sdk-ui/components/Switch'
import { RadioGroup } from '@openai/apps-sdk-ui/components/RadioGroup'
import { SegmentedControl } from '@openai/apps-sdk-ui/components/SegmentedControl'
import { Slider } from '@openai/apps-sdk-ui/components/Slider'

function Checks({ record }) {
  const [mixed, setMixed] = useState('indeterminate')
  return (
    <form>
      <Checkbox
        name="export"
        label="Export"
        value="yes"
        onCheckedChange={(value) => record(value)}
      />
      <Checkbox
        name="access"
        label="Access"
        value="yes"
        checked={mixed}
        onCheckedChange={(value) => {
          record(value)
          setMixed(value)
        }}
      />
      <Checkbox name="locked" label="Locked" value="yes" disabled defaultChecked />
    </form>
  )
}

function Switches({ record }) {
  return (
    <form>
      <Switch
        label="Updates"
        name="updates"
        value="yes"
        onCheckedChange={(value) => record(value)}
      />
    </form>
  )
}

function Radios({ record }) {
  return (
    <form>
      <RadioGroup
        name="mode"
        aria-label="Mode"
        defaultValue="day"
        onChange={(value) => record(value)}
      >
        <RadioGroup.Item value="day">Day</RadioGroup.Item>
        <RadioGroup.Item value="week" disabled>
          Week
        </RadioGroup.Item>
        <RadioGroup.Item value="month">Month</RadioGroup.Item>
      </RadioGroup>
    </form>
  )
}

function Segments({ record }) {
  const [period, setPeriod] = useState('day')
  return (
    <SegmentedControl
      aria-label="Period"
      value={period}
      onChange={(value) => {
        setPeriod(value)
        record(value)
      }}
    >
      <SegmentedControl.Option value="day">Day</SegmentedControl.Option>
      <SegmentedControl.Option value="week" disabled>
        Week
      </SegmentedControl.Option>
      <SegmentedControl.Option value="month">Month</SegmentedControl.Option>
    </SegmentedControl>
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
      onChange={(value) => {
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
