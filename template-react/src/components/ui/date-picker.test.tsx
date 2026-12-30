import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { dayKey, moveDay, moveMonth, parseDay } from './calendar'
import { DatePicker } from './date-picker'

it('moves by calendar days and clamps leap days to the target month', () => {
  const january = Date.parse('2024-01-31')
  const leap = moveMonth(january, 1)
  expect(dayKey(leap)).toBe('2024-02-29')
  expect(dayKey(moveMonth(leap, 12))).toBe('2025-02-28')
  expect(dayKey(moveMonth(january, -1))).toBe('2023-12-31')
  expect(dayKey(moveDay(Date.parse('2024-03-10'), 'ArrowRight', false)!)).toBe('2024-03-11')
  expect(parseDay('2025-02-29')).toBeUndefined()
  expect(parseDay('2024-02-01T00:00:00Z')).toBeUndefined()
})

it('submits a civil date, leaves invalid values blank and excludes disabled controls', () => {
  const props = { label: 'Deadline', name: 'due', onValueChange: vi.fn(), min: '2024-02-01' }
  const { container, rerender } = render(
    <form>
      <DatePicker {...props} value="2024-02-29" />
    </form>,
  )
  const form = () => new FormData(container.querySelector('form')!)
  expect(form().get('due')).toBe('2024-02-29')
  expect(screen.getByRole('button')).toHaveAccessibleName('Deadline, February 29, 2024')
  expect(screen.getByRole('button')).toHaveTextContent('02/29/24')
  rerender(
    <form>
      <DatePicker {...props} value="2024-01-30" triggerShowIcon={false} />
    </form>,
  )
  expect(form().get('due')).toBe('')
  expect(screen.getByRole('button')).toHaveAccessibleName('Deadline, Select date')
  expect(screen.getByRole('button').querySelector('[data-icon=calendar]')).toBeNull()
  rerender(
    <form>
      <DatePicker {...props} max="2024-01-31" />
    </form>,
  )
  expect(screen.getByRole('button')).toBeDisabled()
  expect(form().has('due')).toBe(false)
})

it('keeps one calendar tab stop, crosses months and commits only an enabled day', async () => {
  const change = vi.fn()
  render(
    <DatePicker
      label="Deadline"
      value="2024-02-29"
      min="2024-02-27"
      max="2024-03-02"
      onValueChange={change}
    />,
  )
  fireEvent.click(screen.getByRole('button'))
  const grid = await screen.findByRole('grid')
  const cell = (date: string) =>
    grid.querySelector<HTMLButtonElement>('[data-date="' + date + '"]')!
  expect(grid.querySelectorAll('[data-date]')).toHaveLength(29)
  expect(grid.querySelectorAll('tbody tr')).toHaveLength(5)
  expect(cell('2024-03-01')).toBeNull()
  expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
  expect(cell('2024-02-26')).toBeDisabled()
  await waitFor(() => expect(cell('2024-02-29')).toHaveFocus())
  fireEvent.keyDown(cell('2024-02-29'), { key: 'ArrowRight' })
  expect(grid).toHaveAccessibleName('March 2024')
  expect(grid.querySelectorAll('tbody tr')).toHaveLength(6)
  expect(cell('2024-03-01')).toHaveFocus()
  fireEvent.keyDown(cell('2024-03-01'), { key: 'PageDown' })
  expect(cell('2024-03-02')).toHaveFocus()
  expect(change).not.toHaveBeenCalled()
  fireEvent.click(cell('2024-03-02'))
  expect(change).toHaveBeenCalledWith('2024-03-02')
})

it('clears through an independent button and opens the calendar with an arrow', async () => {
  const change = vi.fn()
  render(<DatePicker label="Due" value="2024-02-29" clearable onValueChange={change} />)
  const opener = screen.getByRole('button', { name: /^Due,/ })
  fireEvent.click(screen.getByRole('button', { name: 'Clear current value' }))
  expect(change).toHaveBeenCalledExactlyOnceWith('')
  expect(opener).toHaveFocus()
  expect(screen.queryByRole('grid')).toBeNull()
  fireEvent.keyDown(opener, { key: 'ArrowUp' })
  await screen.findByRole('grid')
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'February 29, 2024' })).toHaveFocus(),
  )
})
