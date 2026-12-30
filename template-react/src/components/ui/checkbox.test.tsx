import { fireEvent, render, screen } from '@testing-library/react'
import { createRef, useState } from 'react'
import { expect, it, vi } from 'vitest'

import { Checkbox } from './checkbox'

it('moves from mixed to checked, then unchecked, with native form values', () => {
  function SelectAll() {
    const [value, setValue] = useState<boolean | 'mixed'>('mixed')
    return (
      <form>
        <Checkbox
          aria-label="All folders"
          name="folders"
          value="all"
          checked={value === true}
          indeterminate={value === 'mixed'}
          onCheckedChange={setValue}
        />
      </form>
    )
  }
  render(<SelectAll />)
  const box = screen.getByRole('checkbox', { name: 'All folders' })
  const value = () => new FormData(box.closest('form')!).get('folders')
  expect(box).toBePartiallyChecked()
  expect(box).toHaveAttribute('data-indeterminate')
  expect(value()).toBeNull()
  fireEvent.click(box)
  expect(box).toBeChecked()
  expect(box).toHaveAttribute('data-checked')
  expect(value()).toBe('all')
  fireEvent.click(box)
  expect(box).toHaveAttribute('data-unchecked')
  expect(value()).toBeNull()
})

it('forwards the control ref and leaves disabled mixed state intact', () => {
  const change = vi.fn()
  const ref = createRef<HTMLElement>()
  render(
    <form>
      <Checkbox
        ref={ref}
        aria-label="All folders"
        aria-invalid="true"
        name="folders"
        checked
        disabled
        indeterminate
        onCheckedChange={change}
      />
    </form>,
  )
  const box = screen.getByRole('checkbox')
  expect(box).toBe(ref.current)
  expect(box).toHaveAttribute('aria-invalid', 'true')
  fireEvent.click(box)
  expect(change).not.toHaveBeenCalled()
  expect(box).toBePartiallyChecked()
  expect(new FormData(box.closest('form')!).has('folders')).toBe(false)
})
