import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { Alert } from './alert'

it('keeps static notes quiet and uses decorative indicators for each tone', () => {
  const { rerender } = render(<Alert>Saved locally.</Alert>)
  const note = screen.getByRole('note')
  expect(note).toHaveAttribute('data-tone', 'info')
  expect(note).toHaveAttribute('data-variant', 'soft')
  expect(note).toHaveAttribute('data-actions-placement', 'auto')
  expect(note).toHaveTextContent('Saved locally.')
  for (const tone of ['info', 'neutral', 'warning', 'success', 'danger'] as const) {
    rerender(<Alert tone={tone} title="Update" />)
    expect(note).toHaveAttribute('role', 'note')
    expect(note).toHaveTextContent('Update')
    const indicator = note.querySelector('svg')
    expect(indicator).toHaveAttribute('data-icon', tone === 'neutral' ? 'info' : tone)
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
  }
})

it('accepts an explicit announcement and action while preserving the caller’s indicator', () => {
  const retry = vi.fn()
  const { rerender } = render(
    <Alert
      role="alert"
      tone="danger"
      variant="outline"
      title={<strong>Save failed</strong>}
      indicator={<span>!</span>}
      actionsPlacement="bottom"
      actions={
        <button type="button" onClick={retry}>
          Retry
        </button>
      }
    >
      Check your connection.
    </Alert>,
  )
  const alert = screen.getByRole('alert')
  expect(alert).toHaveAttribute('data-variant', 'outline')
  expect(alert).toHaveAttribute('data-actions-placement', 'bottom')
  expect(alert).toHaveTextContent('!Save failed')
  expect(alert).toHaveTextContent('Check your connection.')
  expect(alert.querySelector('svg')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(retry).toHaveBeenCalledOnce()
  rerender(
    <Alert role="status" indicator={false}>
      Saved.
    </Alert>,
  )
  expect(screen.getByRole('status').querySelector('[data-slot="alert-indicator"]')).toBeNull()
  expect(screen.queryByRole('button')).toBeNull()
})
