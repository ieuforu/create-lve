import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { CopyButton, CopyTooltip } from './copy-tooltip'

afterEach(() => vi.unstubAllGlobals())

it('copies the actual value only on activation, never submits, and waits for success', async () => {
  let finish!: () => void
  const writeText = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve
      }),
  )
  const submit = vi.fn()
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  render(
    <form onSubmit={submit}>
      <CopyTooltip copyValue="sess_15675">Session ID</CopyTooltip>
    </form>,
  )
  const trigger = screen.getByRole('button', { name: 'Session ID' })
  fireEvent.pointerDown(trigger)
  expect(writeText).not.toHaveBeenCalled()
  fireEvent.click(trigger)
  fireEvent.click(trigger)
  expect(writeText).toHaveBeenCalledExactlyOnceWith('sess_15675')
  expect(submit).not.toHaveBeenCalled()
  expect(trigger).toHaveAttribute('aria-busy', 'true')
  expect(screen.getByRole('status')).not.toHaveTextContent('Copied')
  await act(async () => finish())
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Copied')
  expect(trigger).not.toHaveAttribute('aria-busy')
  fireEvent.click(trigger)
  expect(writeText).toHaveBeenCalledTimes(1)
})

it('allows retry immediately after failure, then clears the status', async () => {
  const writeText = vi
    .fn()
    .mockRejectedValueOnce(new Error('denied'))
    .mockResolvedValueOnce(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  render(<CopyButton aria-label="Copy link" copyValue="docs" />)
  const button = screen.getByRole('button', { name: 'Copy link' })
  fireEvent.click(button)
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copy failed'))
  fireEvent.click(button)
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied'))
  expect(writeText).toHaveBeenCalledTimes(2)
  await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement(), { timeout: 1800 })
})

it('ignores stale writes even if a value is changed and restored', async () => {
  let finish!: () => void
  const writeText = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    .mockRejectedValueOnce(new Error('denied'))
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const sample = (copyValue: string) => <CopyButton copyValue={copyValue} aria-label="Copy link" />
  const { rerender } = render(sample('old'))
  const button = screen.getByRole('button', { name: 'Copy link' })
  fireEvent.click(button)
  rerender(sample(''))
  expect(button).toBeDisabled()
  rerender(sample('old'))
  fireEvent.click(button)
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copy failed'))
  await act(async () => finish())
  expect(screen.getByRole('status')).toHaveTextContent('Copy failed')
})
