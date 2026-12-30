import { DirectionProvider } from '@base-ui/react/direction-provider'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { Slider } from './slider'

it('keeps numeric form values while displaying and announcing units', () => {
  render(
    <form>
      <Slider
        label="Zoom"
        name="zoom"
        min={0.5}
        max={2}
        step={0.25}
        defaultValue={1}
        formatValue={(v) => v + '×'}
        marks={[0, 0.5, 0.5, 1, 2, 3]}
      />
    </form>,
  )
  const slider = screen.getByRole('slider', { name: 'Zoom' })
  const form = slider.closest('form')!
  expect(form.querySelectorAll('[data-slot="slider-mark"]')).toHaveLength(3)
  fireEvent.keyDown(slider, { key: 'ArrowRight' })
  expect(slider).toHaveAttribute('aria-valuetext', '1.25×')
  expect(screen.getByText('1.25×')).toBeInTheDocument()
  expect(new FormData(form).get('zoom')).toBe('1.25')
  fireEvent.keyDown(slider, { key: 'End' })
  expect(slider).toHaveAttribute('aria-valuenow', '2')
  fireEvent.keyDown(slider, { key: 'Home' })
  expect(slider).toHaveAttribute('aria-valuenow', '0.5')
})

it('respects RTL, controlled state and disabled form submission', () => {
  const onChange = vi.fn()
  const view = (disabled: boolean) => (
    <form dir="rtl">
      <DirectionProvider direction="rtl">
        <Slider
          label="Volume"
          name="volume"
          value={50}
          showValue={false}
          disabled={disabled}
          onValueChange={onChange}
        />
      </DirectionProvider>
    </form>
  )
  const { rerender } = render(view(false))
  const slider = screen.getByRole('slider', { name: 'Volume' })
  fireEvent.keyDown(slider, { key: 'ArrowLeft' })
  expect(onChange.mock.calls[0]?.[0]).toBe(51)
  expect(slider).toHaveAttribute('aria-valuenow', '50')
  expect(slider.closest('form')!.querySelector('output')).toBeNull()
  rerender(view(true))
  expect(slider).toBeDisabled()
  expect(new FormData(slider.closest('form')!).has('volume')).toBe(false)
})

it('shares the form control and commit callback with the numeric editor', () => {
  const committed = vi.fn()
  render(
    <form>
      <Slider label="Level" name="level" defaultValue={50} step={5} onValueCommitted={committed} />
    </form>,
  )
  const field = screen.getByRole('textbox', { name: 'Level value' })
  const range = screen.getByRole('slider', { name: 'Level' })
  field.focus()
  fireEvent.change(field, { target: { value: '65' } })
  expect(range).toHaveValue('50')
  fireEvent.keyDown(field, { key: 'Enter' })
  expect(range).toHaveValue('65')
  expect(committed).toHaveBeenCalledWith(65, expect.objectContaining({ reason: 'input-change' }))
  expect(new FormData(range.closest('form')!).getAll('level')).toEqual(['65'])
  field.focus()
  fireEvent.change(field, { target: { value: '200' } })
  fireEvent.blur(field)
  expect(field).toHaveValue('100')
  fireEvent.keyDown(range, { key: 'ArrowLeft', shiftKey: true })
  expect(field).toHaveValue('50')
})

it('honors a canceled numeric change', () => {
  render(<Slider label="Level" defaultValue={3} onValueChange={(_, details) => details.cancel()} />)
  const field = screen.getByRole('textbox', { name: 'Level value' })
  fireEvent.change(field, { target: { value: '7' } })
  fireEvent.blur(field)
  expect(field).toHaveValue('3')
  expect(screen.getByRole('slider')).toHaveValue('3')
})

it('keeps units out of form data and resets through the same range control', () => {
  const change = vi.fn()
  render(
    <form>
      <Slider
        label="Duration"
        name="duration"
        min={0}
        max={100}
        defaultValue={65}
        unit="ms"
        resetValue={50}
        marks={[{ value: 50, label: 'Medium' }, 0, 100]}
        onValueChange={change}
      />
    </form>,
  )
  const range = screen.getByRole('slider', { name: 'Duration' })
  const editor = screen.getByRole('textbox', { name: 'Duration value' })
  expect(editor).toHaveAccessibleDescription('ms')
  expect(range).toHaveAttribute('aria-valuetext', '65 ms')
  fireEvent.click(screen.getByRole('button', { name: 'Reset to default' }))
  expect(change).toHaveBeenCalledTimes(1)
  expect(range).toHaveFocus()
  expect(range).toHaveAttribute('aria-valuetext', '50 ms, Medium')
  expect(editor).toHaveValue('50')
  expect(new FormData(range.closest('form')!).getAll('duration')).toEqual(['50'])
})
