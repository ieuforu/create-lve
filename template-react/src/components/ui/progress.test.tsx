import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { CircularProgress } from './circular-progress'
import { LoadingDots } from './loading-dots'
import { Spinner } from './spinner'

it('announces a named wait once and leaves inline decorations silent', () => {
  const { container } = render(
    <>
      <LoadingDots label="Waiting for a reply" />
      <LoadingDots />
      <Spinner size={12} strokeWidth={1.5} />
    </>,
  )
  const status = screen.getByRole('status', { name: 'Waiting for a reply' })
  expect(status.children).toHaveLength(3)
  expect(screen.getAllByRole('status')).toHaveLength(1)
  expect(container.querySelector('[data-slot=loading-dots][aria-hidden=true]')).toBeInTheDocument()
  expect(container.querySelector('circle')).toHaveAttribute('stroke-width', '1.5')
})

it('leaves unknown work indeterminate without a second announcement or a fake percentage', () => {
  const { rerender } = render(<CircularProgress label="Sending" />)
  const meter = screen.getByRole('progressbar', { name: 'Sending' })
  expect(meter).not.toHaveAttribute('aria-valuenow')
  expect(meter.querySelector('[data-slot=spinner]')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.queryByRole('status')).toBeNull()
  rerender(<CircularProgress label="Sending" value={60} />)
  expect(meter).toHaveAttribute('aria-valuenow', '60')
  expect(meter.querySelector('[data-slot=spinner]')).toBeNull()
  rerender(<CircularProgress label="Sending" value={NaN} />)
  expect(meter).not.toHaveAttribute('aria-valuenow')
})

it('uses the same bounds for the arc, current value and accessible units', () => {
  const { rerender } = render(
    <CircularProgress label="Upload" value={1} max={4} aria-valuetext="One file of four" />,
  )
  const meter = screen.getByRole('progressbar', { name: 'Upload' })
  const arc = meter.querySelector('circle:last-of-type')
  expect(meter).toHaveAttribute('aria-valuetext', 'One file of four')
  expect(meter).toHaveAttribute('aria-valuenow', '1')
  expect(meter).toHaveAttribute('aria-valuemax', '4')
  expect(arc).toHaveAttribute('stroke-dashoffset', '75')
  rerender(<CircularProgress label="Upload" value={7} max={4} />)
  expect(meter).toHaveAttribute('aria-valuenow', '4')
  expect(arc).toHaveAttribute('stroke-dashoffset', '0')
  rerender(<CircularProgress label="Upload" value={-1} max={0} />)
  expect(meter).toHaveAttribute('aria-valuenow', '0')
  expect(meter).toHaveAttribute('aria-valuemax', '100')
  expect(arc).toHaveAttribute('stroke-dashoffset', '100')
  expect(arc).toHaveAttribute('stroke-linecap', 'butt')
})
