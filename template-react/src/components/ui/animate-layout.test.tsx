import { fireEvent, render, screen } from '@testing-library/react'
import { StrictMode, useRef, useState } from 'react'
import { expect, it } from 'vitest'

import { AnimateLayout, AnimateLayoutGroup } from './animate-layout'

function Disclosure() {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(true)
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-controls="panel"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Toggle
      </button>
      <button type="button" onClick={() => setOpen(false)}>
        Dismiss
      </button>
      <AnimateLayout id="panel" open={open} returnFocusRef={trigger}>
        <input
          aria-label="Draft"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
          }}
        />
      </AnimateLayout>
    </>
  )
}

it('keeps a draft mounted while inert and restores focus only when collapsing around it', () => {
  render(
    <StrictMode>
      <Disclosure />
    </StrictMode>,
  )
  const trigger = screen.getByRole('button', { name: 'Toggle' })
  const dismiss = screen.getByRole('button', { name: 'Dismiss' })
  const draft = screen.getByLabelText('Draft')
  draft.focus()
  fireEvent.change(draft, { target: { value: 'In progress' } })
  fireEvent.keyDown(draft, { key: 'Escape' })
  expect(draft.closest('#panel')).toHaveAttribute('inert')
  expect(trigger).toHaveFocus()
  fireEvent.click(trigger)
  expect(screen.getByLabelText('Draft')).toBe(draft)
  expect(draft).toHaveValue('In progress')
  expect(draft.closest('#panel')).not.toHaveAttribute('inert')
  dismiss.focus()
  fireEvent.click(dismiss)
  expect(dismiss).toHaveFocus()
})

it('commits the actual DOM order and preserves the focused item across reorder and insertion', () => {
  function list(order: string) {
    return (
      <AnimateLayoutGroup as="ul" aria-label="Tasks">
        {Array.from(order, (id) => (
          <li key={id}>
            <button type="button">{id}</button>
          </li>
        ))}
      </AnimateLayoutGroup>
    )
  }
  const { rerender } = render(list('ABC'))
  const row = screen.getByRole('button', { name: 'B' })
  row.focus()
  for (const order of ['CBA', 'AXBC', 'BC', 'ABC']) {
    rerender(list(order))
    expect(screen.getByRole('list', { name: 'Tasks' })).toHaveTextContent(order)
    expect(screen.getAllByRole('listitem')).toHaveLength(order.length)
    expect(row).toHaveFocus()
  }
})
