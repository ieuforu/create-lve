import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

it('clears from a separate button and restores focus without opening the list', () => {
  function Example() {
    const [value, setValue] = useState<string | null>('paid')
    return (
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="Plan" clearLabel="Reset plan" onClear={() => setValue(null)}>
          <SelectValue placeholder="Choose plan" />
        </SelectTrigger>
      </Select>
    )
  }
  render(<Example />)
  const button = screen.getByRole('button', { name: 'Reset plan' })
  const trigger = screen.getByRole('combobox')
  expect(trigger).not.toContainElement(button)
  fireEvent.click(button)
  expect(trigger).toHaveFocus()
  expect(trigger).toHaveTextContent('Choose plan')
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(trigger).toHaveAttribute('data-placeholder')
})

it.each([{ readOnly: true }, { disabled: true }, { value: null }])(
  'does not clear when unavailable %o',
  (props) => {
    const clear = vi.fn()
    render(
      <Select defaultValue="paid" {...props}>
        <SelectTrigger aria-label="Plan" onClear={clear}>
          <SelectValue />
        </SelectTrigger>
      </Select>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    expect(clear).not.toHaveBeenCalled()
  },
)

const branches = Array.from({ length: 16 }, (_, i) => ({ label: 'Branch ' + i, value: String(i) }))
function Branches({ count, searchable }: { count: number; searchable?: boolean }) {
  const items = branches.slice(0, count)
  return (
    <Select items={items} defaultValue="0" searchable={searchable} defaultOpen>
      <SelectTrigger aria-label="Branch">
        <SelectValue />
      </SelectTrigger>
      <SelectContent searchLabel="Find branch" emptyMessage="No branches">
        {items.map((item, index) => (
          <SelectItem key={item.value} value={item.value} disabled={index === 1 || index === 2}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

it('filters long lists, exposes an empty state and commits only on Enter', async () => {
  render(<Branches count={16} />)
  const search = await screen.findByRole('searchbox', { name: 'Find branch' })
  fireEvent.change(search, { target: { value: 'missing' } })
  await screen.findByText('No branches')
  fireEvent.change(search, { target: { value: 'branch 15' } })
  await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
  const trigger = screen.getByRole('combobox')
  expect(trigger).toHaveTextContent('Branch 0')
  fireEvent.keyDown(search, { key: 'Enter' })
  await waitFor(() => expect(trigger).toHaveTextContent('Branch 15'))
})

it('keeps compact menus unfiltered and skips consecutive disabled choices in both directions', async () => {
  render(<Branches count={15} />)
  const main = await screen.findByRole('option', { name: 'Branch 0' })
  const next = screen.getByRole('option', { name: 'Branch 3' })
  expect(screen.queryByRole('searchbox')).toBeNull()
  fireEvent.keyDown(main, { key: 'ArrowDown' })
  expect(next).toHaveFocus()
  fireEvent.keyDown(next, { key: 'ArrowUp' })
  expect(main).toHaveFocus()
})

it('lets a short or asynchronous list opt into search', async () => {
  const { rerender } = render(<Branches count={3} searchable />)
  const search = await screen.findByRole('searchbox')
  rerender(<Branches count={16} searchable />)
  expect(screen.getByRole('searchbox')).toBe(search)
})
