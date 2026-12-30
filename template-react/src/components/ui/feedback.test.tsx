import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { EmptyMessage } from './empty-message'
import { Progress } from './progress'
import { Skeleton } from './skeleton'
import { Spinner } from './spinner'

it('keeps empty results quiet and the action focused as text and decoration change', () => {
  const clear = vi.fn()
  const actions = (
    <button type="button" onClick={clear}>
      Clear filters
    </button>
  )
  const { rerender } = render(
    <EmptyMessage
      title="No matches"
      description="Try a different filter."
      icon={<span role="img" aria-label="Search" />}
      actions={actions}
    />,
  )
  expect(screen.getByText('No matches')).toBeInTheDocument()
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getByRole('img', { hidden: true })).toBeInTheDocument()
  const button = screen.getByRole('button', { name: 'Clear filters' })
  button.focus()
  rerender(<EmptyMessage description="Try a different filter." actions={actions} />)
  expect(screen.queryByText('No matches')).toBeNull()
  expect(screen.queryByRole('img', { hidden: true })).toBeNull()
  expect(screen.getByText('Try a different filter.')).toBeInTheDocument()
  expect(button).toHaveFocus()
  fireEvent.click(button)
  expect(clear).toHaveBeenCalledOnce()
})

it('only announces labelled spinners and keeps skeletons decorative', () => {
  const { container } = render(
    <>
      <Spinner label="Loading" size={14} />
      <Spinner />
      <Skeleton round />
      <Skeleton />
    </>,
  )
  const status = screen.getByRole('status', { name: 'Loading' })
  expect(status.querySelector('svg')).toHaveAttribute('width', '14')
  expect(screen.getAllByRole('status')).toHaveLength(1)
  expect(container.querySelectorAll('[data-slot="skeleton"][aria-hidden=true]')).toHaveLength(2)
  expect(container.querySelector('[data-slot="spinner"][aria-hidden=true]')).toBeInTheDocument()
})

it('keeps the visible progress synchronized with its accessible value and units', () => {
  const { rerender } = render(
    <Progress label="Uploading" value={1} max={4} aria-valuetext="One of four" />,
  )
  const progress = screen.getByRole('progressbar', { name: 'Uploading' })
  const bar = progress.querySelector('[data-slot=progress-indicator]')
  expect(progress).toHaveAttribute('aria-valuetext', 'One of four')
  expect(progress).toHaveAttribute('aria-valuenow', '1')
  expect(bar).toHaveStyle({ width: '25%' })
  rerender(<Progress label="Uploading" value={7} max={4} />)
  expect(progress).toHaveAttribute('aria-valuenow', '4')
  expect(bar).toHaveStyle({ width: '100%' })
  rerender(<Progress label="Uploading" value={NaN} max={0} />)
  expect(progress).toHaveAttribute('aria-valuemin', '0')
  expect(progress).toHaveAttribute('aria-valuemax', '100')
  expect(progress).toHaveAttribute('aria-valuenow', '0')
  expect(bar).toHaveStyle({ width: '0%' })
})

it('keeps empty-state recovery interactive when it fills a failed panel', () => {
  const { container } = render(
    <EmptyMessage
      fill="absolute"
      tone="warning"
      iconSize="sm"
      icon={<span />}
      title="No connection"
      actions={<button type="button">Retry</button>}
    />,
  )
  expect(container.firstChild).toHaveClass('absolute', 'inset-0', 'text-warning')
  expect(container.querySelector('[data-slot=empty-message-icon]')).toHaveClass('size-8')
  expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled()
})
