import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

it.each([0, 1])(
  'clears and restores focus without opening the list (click detail %i)',
  (detail) => {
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
    fireEvent.click(button, { detail })
    expect(trigger).toHaveFocus()
    expect(trigger.hasAttribute('data-pointer-return')).toBe(detail > 0)
    fireEvent.keyDown(trigger, { key: 'Tab' })
    expect(trigger).not.toHaveAttribute('data-pointer-return')
    expect(trigger).toHaveTextContent('Choose plan')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('data-placeholder')
  },
)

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

it('keeps a busy trigger focusable without opening, clearing or submitting an empty choice', () => {
  const onOpenChange = vi.fn()
  const onClick = vi.fn()
  const control = (busy: boolean) => (
    <form>
      <Select name="plan" defaultValue="paid" onOpenChange={onOpenChange}>
        <SelectTrigger aria-label="Plan" loading={busy} invalid onClick={onClick} onClear={vi.fn()}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="paid">Paid</SelectItem>
        </SelectContent>
      </Select>
    </form>
  )
  const { rerender } = render(control(false))
  const trigger = screen.getByRole('combobox')
  trigger.focus()
  rerender(control(true))
  expect(trigger).toHaveFocus()
  expect(trigger.tabIndex).toBe(0)
  expect(trigger).toHaveAttribute('aria-busy', 'true')
  expect(trigger).toHaveAttribute('aria-invalid', 'true')
  expect(trigger.querySelector('[data-slot=spinner]')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Clear selection' })).toBeNull()
  fireEvent.pointerDown(trigger)
  fireEvent.mouseDown(trigger)
  fireEvent.click(trigger)
  for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ']) fireEvent.keyDown(trigger, { key })
  expect(onOpenChange).not.toHaveBeenCalled()
  expect(onClick).not.toHaveBeenCalled()
  expect(new FormData(trigger.closest('form')!).get('plan')).toBe('paid')
  rerender(control(false))
  expect(trigger).toHaveFocus()
  expect(screen.getByRole('button', { name: 'Clear selection' })).toBeInTheDocument()
  fireEvent.keyDown(trigger, { key: 'ArrowDown' })
  expect(onOpenChange).toHaveBeenCalledOnce()
})

it('keeps the option list open during IME confirmation', async () => {
  render(<Branches count={16} />)
  const field = await screen.findByRole('searchbox')
  fireEvent.change(field, { target: { value: 'branch 15' } })
  await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
  fireEvent.keyDown(field, { key: 'Enter', isComposing: true })
  expect(screen.getByRole('combobox')).toHaveTextContent('Branch 0')
  expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true')
  fireEvent.keyDown(field, { key: 'Enter' })
  await waitFor(() => expect(screen.getByRole('combobox')).toHaveTextContent('Branch 15'))
})
