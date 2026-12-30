import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'

import { SegmentedControl } from './segmented-control'

const options = [
  { value: 'daily', label: 'Day' },
  { value: 'weekly', label: 'Week', disabled: true },
  { value: 'monthly', label: 'Month' },
]

it('chooses a single form value and skips unavailable options', () => {
  function Example() {
    const [value, setValue] = useState('daily')
    return (
      <form>
        <SegmentedControl
          activation="automatic"
          label="Period"
          name="period"
          options={options}
          value={value}
          onValueChange={setValue}
        />
      </form>
    )
  }
  render(<Example />)
  const group = screen.getByRole('radiogroup', { name: 'Period' })
  const day = screen.getByRole('radio', { name: 'Day' })
  const month = screen.getByRole('radio', { name: 'Month' })
  expect(day).toBeChecked()
  fireEvent.click(screen.getByRole('radio', { name: 'Week' }))
  expect(day).toBeChecked()
  fireEvent.click(month)
  fireEvent.click(month)
  expect(day).not.toBeChecked()
  expect(month).toBeChecked()
  expect(new FormData(group.closest('form')!).getAll('period')).toEqual(['monthly'])
})

it('does not clear or submit a disabled selection', () => {
  const change = vi.fn()
  render(
    <form>
      <SegmentedControl
        activation="automatic"
        block
        disabled
        label="Period"
        name="period"
        options={options}
        value="daily"
        onValueChange={change}
      />
    </form>,
  )
  const month = screen.getByRole('radio', { name: 'Month' })
  fireEvent.click(month)
  expect(change).not.toHaveBeenCalled()
  expect(new FormData(month.closest('form')!).has('period')).toBe(false)
})

it('keeps the manually activated segment selected on repeat clicks and submits one value', () => {
  const change = vi.fn()
  const { container, rerender } = render(
    <form>
      <SegmentedControl
        label="Period"
        name="period"
        options={options}
        value="daily"
        onValueChange={change}
      />
    </form>,
  )
  expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Day' }))
  fireEvent.click(screen.getByRole('button', { name: 'Week' }))
  expect(change).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Month' }))
  expect(change).toHaveBeenCalledExactlyOnceWith('monthly')
  expect(new FormData(container.querySelector('form')!).getAll('period')).toEqual(['daily'])
  rerender(
    <form>
      <SegmentedControl
        disabled
        label="Period"
        name="period"
        options={options}
        value="daily"
        onValueChange={change}
      />
    </form>,
  )
  expect(new FormData(container.querySelector('form')!).has('period')).toBe(false)
})

it('names icon-only segments and excludes decorative icons from visible labels', () => {
  render(
    <SegmentedControl
      label="Mode"
      options={[
        { value: 'icon', label: 'Archive', icon: <svg aria-label="folder" />, iconOnly: true },
        { value: 'text', label: 'All items', icon: <svg aria-label="grid" /> },
        { value: 'fallback', label: 'Other', iconOnly: true },
      ]}
      value="icon"
      onValueChange={vi.fn()}
    />,
  )
  expect(screen.getByRole('button', { name: 'Archive' })).toHaveTextContent('')
  expect(screen.getByRole('button', { name: 'All items' })).toHaveTextContent('All items')
  expect(screen.getByRole('button', { name: 'Other' })).toHaveTextContent('Other')
})
