import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { DateRangePicker } from './date-range-picker'

const value = { start: '2024-02-28', end: '2024-03-01' }
const field = { label: 'Stay', name: 'stay', value, min: '2024-02-20', max: '2024-03-10' }
const cell = (date: string) =>
  screen.getByRole('grid').querySelector<HTMLButtonElement>('[data-date="' + date + '"]')!

it('submits two dates in chronological order, excluding invalid or disabled selections', () => {
  const props = { ...field, onValueChange: vi.fn() }
  const view = render(
    <form>
      <DateRangePicker {...props} />
    </form>,
  )
  const values = () => new FormData(view.container.querySelector('form')!).getAll('stay')
  expect(values()).toEqual([value.start, value.end])
  expect(screen.getByRole('button')).toHaveTextContent('02/28/24 - 03/01/24')
  for (const invalid of [
    { start: '2024-02-30', end: value.end },
    { start: value.end, end: value.start },
    { start: '2024-02-19', end: value.end },
    { start: value.start, end: '2024-03-11' },
  ]) {
    view.rerender(
      <form>
        <DateRangePicker {...props} value={invalid} />
      </form>,
    )
    expect(values()).toEqual(['', ''])
    expect(screen.getByRole('button')).toHaveAccessibleName('Stay, Select dates')
  }
  view.rerender(
    <form>
      <DateRangePicker {...props} maxRangeDays={2} />
    </form>,
  )
  expect(values()).toEqual(['', ''])
  view.rerender(
    <form>
      <DateRangePicker {...props} disabled />
    </form>,
  )
  expect(values()).toEqual([])
})

it('previews reverse ranges without changing the form, then commits on the second date', async () => {
  const changed = vi.fn()
  const view = render(
    <form>
      <DateRangePicker {...field} allowReverse maxRangeDays={3} onValueChange={changed} />
    </form>,
  )
  fireEvent.click(screen.getByRole('button'))
  const grid = await screen.findByRole('grid')
  expect(grid.querySelectorAll('[aria-selected=true]')).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: 'Next month' }))
  expect(grid.querySelectorAll('[aria-selected=true]')).toHaveLength(1)
  fireEvent.click(cell(value.end))
  await waitFor(() => expect(cell(value.end)).toHaveFocus())
  expect(screen.getByRole('status')).toHaveTextContent('Choose end')
  expect(grid.querySelectorAll('[aria-selected=true]')).toHaveLength(1)
  expect(cell('2024-03-04')).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Previous month' }))
  expect(cell('2024-02-27')).toBeDisabled()
  fireEvent.pointerEnter(cell(value.start), { pointerType: 'mouse' })
  expect(cell(value.start).parentElement).toHaveClass('bg-soft')
  expect(changed).not.toHaveBeenCalled()
  expect(new FormData(view.container.querySelector('form')!).getAll('stay')).toEqual([
    value.start,
    value.end,
  ])
  fireEvent.keyDown(cell(value.start), { key: 'ArrowRight' })
  fireEvent.keyDown(cell('2024-02-29'), { key: 'ArrowRight' })
  expect(cell(value.end)).toHaveFocus()
  fireEvent.keyDown(cell(value.end), { key: 'ArrowLeft' })
  expect(cell('2024-02-29')).toHaveFocus()
  expect(cell(value.start).parentElement).not.toHaveClass('bg-soft')
  fireEvent.click(cell('2024-02-29'))
  expect(changed).toHaveBeenCalledExactlyOnceWith({ start: '2024-02-29', end: value.end })
})

it('discards the draft on Escape and accepts an inclusive single-day range', async () => {
  const changed = vi.fn()
  render(
    <DateRangePicker
      {...field}
      value={{ start: '2024-03-01', end: '2024-03-01' }}
      maxRangeDays={1}
      onValueChange={changed}
    />,
  )
  expect(screen.getByRole('button')).toHaveTextContent(/^03\/01\/24$/)
  const trigger = screen.getByRole('button')
  fireEvent.click(trigger)
  await screen.findByRole('grid')
  fireEvent.click(cell('2024-03-05'))
  expect(cell('2024-03-06')).toBeDisabled()
  fireEvent.keyDown(cell('2024-03-05'), { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
  expect(changed).not.toHaveBeenCalled()
  fireEvent.click(trigger)
  await screen.findByRole('grid')
  expect(screen.getByRole('status')).toHaveTextContent('Choose start')
  fireEvent.click(cell('2024-03-06'))
  fireEvent.click(cell('2024-03-06'))
  expect(changed).toHaveBeenCalledExactlyOnceWith({ start: '2024-03-06', end: '2024-03-06' })
})

it('validates shortcuts independently of the draft and can clear a selection', async () => {
  const changed = vi.fn()
  render(
    <DateRangePicker
      {...field}
      maxRangeDays={3}
      closeOnSelect
      onValueChange={changed}
      shortcuts={[
        { label: 'Leap week', start: '2024-02-26', end: '2024-03-03' },
        { label: 'Leap day', start: '2024-02-29', end: '2024-02-29' },
      ]}
    />,
  )
  const trigger = screen.getByRole('button')
  fireEvent.click(trigger)
  await screen.findByRole('grid')
  fireEvent.click(cell('2024-02-22'))
  expect(screen.getByRole('button', { name: 'Leap week' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Leap day' }))
  expect(changed).toHaveBeenCalledExactlyOnceWith({ start: '2024-02-29', end: '2024-02-29' })
  await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
  fireEvent.click(trigger)
  fireEvent.click(await screen.findByRole('button', { name: 'Clear' }))
  expect(changed).toHaveBeenLastCalledWith(undefined)
})

it('restarts an earlier draft, then keeps the calendar open for another range', async () => {
  const change = vi.fn()
  render(<DateRangePicker {...field} maxRangeDays={3} onValueChange={change} />)
  fireEvent.click(screen.getByRole('button'))
  await screen.findByRole('grid')
  fireEvent.click(cell('2024-02-29'))
  expect(cell('2024-02-21')).toBeEnabled()
  fireEvent.pointerEnter(cell('2024-02-21'), { pointerType: 'mouse' })
  expect(cell('2024-02-24').parentElement).not.toHaveClass('bg-soft')
  fireEvent.click(cell('2024-02-21'))
  expect(change).not.toHaveBeenCalled()
  expect(cell('2024-02-24')).toBeDisabled()
  fireEvent.click(cell('2024-02-23'))
  expect(change).toHaveBeenCalledExactlyOnceWith({ start: '2024-02-21', end: '2024-02-23' })
  expect(screen.getByRole('status')).toHaveTextContent('Choose start')
  expect(cell('2024-02-23')).toHaveFocus()
  fireEvent.keyDown(cell('2024-02-23'), { key: 'ArrowRight' })
  expect(cell('2024-02-24')).toHaveFocus()
})

it('keeps one calendar tab stop and the same draft while crossing grids and resizing', async () => {
  const root = document.documentElement.style
  root.setProperty('--breakpoint-phone', '36rem')
  const media = Object.assign(new EventTarget(), { matches: true })
  vi.stubGlobal('matchMedia', (query: string) =>
    query === '(min-width: 36rem)' ? media : Object.assign(new EventTarget(), { matches: false }),
  )
  const changed = vi.fn()
  try {
    render(
      <DateRangePicker
        {...field}
        value={{ start: '2024-03-01', end: '2024-03-02' }}
        maxRangeDays={2}
        onValueChange={changed}
      />,
    )
    fireEvent.click(screen.getByRole('button'))
    const feb = await screen.findByRole('grid', { name: 'February 2024' })
    expect(screen.getByRole('grid', { name: 'March 2024' })).toBeInTheDocument()
    const first = screen.getByRole('button', { name: 'February 29, 2024' })
    const next = screen.getByRole('button', { name: 'March 1, 2024' })
    await waitFor(() => expect(next).toHaveFocus())
    fireEvent.keyDown(next, { key: 'ArrowLeft' })
    expect(first).toHaveFocus()
    fireEvent.click(first)
    expect(screen.getByRole('button', { name: 'March 2, 2024' })).toBeDisabled()
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(next).toHaveFocus()
    expect(feb).toHaveAccessibleName('February 2024')
    expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1)
    act(() => {
      media.matches = false
      media.dispatchEvent(new Event('change'))
    })
    expect(screen.getByRole('grid')).toHaveAccessibleName('March 2024')
    expect(cell('2024-03-01')).toHaveFocus()
    fireEvent.click(cell('2024-03-01'))
    expect(changed).toHaveBeenCalledExactlyOnceWith({ start: '2024-02-29', end: '2024-03-01' })
  } finally {
    vi.unstubAllGlobals()
    root.removeProperty('--breakpoint-phone')
  }
})

it('steps by whole months without opening, respecting bounds and the inclusive cap', () => {
  const change = vi.fn()
  const props = {
    label: 'Trip',
    min: '2024-01-20',
    max: '2024-03-30',
    triggerStepperUnit: 'month' as const,
    value: { start: '2024-02-01', end: '2024-02-29' },
    onValueChange: change,
  }
  const view = render(<DateRangePicker {...props} />)
  const next = screen.getByRole('button', { name: 'Select next month' })
  const trigger = screen.getByRole('button', { name: 'Trip, February 2024' })
  expect(trigger).toHaveTextContent('February 2024')
  fireEvent.click(screen.getByRole('button', { name: 'Select previous month' }))
  expect(change).toHaveBeenCalledExactlyOnceWith({ start: '2024-01-20', end: '2024-01-31' })
  fireEvent.click(next)
  expect(change).toHaveBeenLastCalledWith({ start: '2024-03-01', end: '2024-03-30' })
  view.rerender(<DateRangePicker {...props} maxRangeDays={29} />)
  expect(next).toHaveAttribute('aria-disabled', 'true')
  fireEvent.click(next)
  expect(change).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('dialog')).toBeNull()
  view.rerender(<DateRangePicker {...props} value={value} />)
  expect(screen.getByRole('button')).toBe(trigger)
  expect(trigger).toHaveTextContent('02/28/24 - 03/01/24')
})
