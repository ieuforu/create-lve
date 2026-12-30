import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { DateRangePicker, type DateRange } from '#/components/ui/date-range-picker'
import { Input } from '#/components/ui/input'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
  MenuTrigger,
} from '#/components/ui/menu'
import { SegmentedControl } from '#/components/ui/segmented-control'
import { Slider } from '#/components/ui/slider'
import { TagInput } from '#/components/ui/tag-input'
import { Textarea } from '#/components/ui/textarea'

export function EditorChecks() {
  const [query, setQuery] = useState('Design')
  const [tags, setTags] = useState(['Draft'])
  const [range, setRange] = useState<DateRange | undefined>({
    start: '2024-02-28',
    end: '2024-03-01',
  })
  const [unit, setUnit] = useState('day')
  return (
    <form
      data-testid="editor"
      className="grid min-w-0 grid-cols-1 gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      <Input
        aria-label="Filter"
        startAdornment="#"
        value={query}
        onValueChange={setQuery}
        onClear={() => setQuery('')}
        clearLabel="Reset filter"
      />
      <Textarea aria-label="Notes" rows={2} autoResize maxRows={4} />
      <TagInput name="keywords" label="Keywords" value={tags} onValueChange={setTags} maxTags={4} />
      <SegmentedControl
        label="Unit"
        name="unit"
        value={unit}
        onValueChange={setUnit}
        options={[
          { value: 'day', label: 'Daily' },
          { value: 'week', label: 'Weekly', disabled: true },
          { value: 'month', label: 'Monthly' },
        ]}
      />
      <Slider label="Strength" name="strength" defaultValue={40} step={10} marks={[0, 50, 100]} />
      <DateRangePicker
        allowReverse
        closeOnSelect
        label="Period"
        name="period"
        min="2024-01-01"
        max="2024-03-31"
        maxRangeDays={7}
        shortcuts={[{ label: 'Last week', start: '2024-03-25', end: '2024-03-31' }]}
        value={range}
        onValueChange={setRange}
      />
      <Menu>
        <MenuTrigger render={<Button />}>Organize</MenuTrigger>
        <MenuContent>
          <MenuSub>
            <MenuSubTrigger>Move into</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Archive notes</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
    </form>
  )
}
