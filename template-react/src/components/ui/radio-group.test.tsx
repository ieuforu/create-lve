import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { RadioGroup, RadioGroupItem } from './radio-group'

it('supports inline item labels and explicitly vertical groups', () => {
  render(
    <form>
      <RadioGroup aria-label="Scope" name="scope" defaultValue="a" orientation="vertical">
        <RadioGroupItem value="a">All</RadioGroupItem>
        <RadioGroupItem value="b" block>
          Some
        </RadioGroupItem>
        <RadioGroupItem value="c" disabled>
          Disabled
        </RadioGroupItem>
      </RadioGroup>
    </form>,
  )
  const group = screen.getByRole('radiogroup', { name: 'Scope' })
  expect(group).toHaveAttribute('aria-orientation', 'vertical')
  fireEvent.click(screen.getByText('Some'))
  fireEvent.click(screen.getByText('Disabled'))
  expect(screen.getByRole('radio', { name: 'Some' })).toBeChecked()
  expect(new FormData(group.closest('form')!).getAll('scope')).toEqual(['b'])
})
