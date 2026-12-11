import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

function UnstableChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('render boom')
  }
  return <p>healthy content</p>
}

describe('ErrorBoundary', () => {
  it('isolates render failures, reports via onError, and recovers on resetKey change', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onError = vi.fn()

    try {
      const { rerender } = render(
        <ErrorBoundary
          resetKey="item-1"
          onError={onError}
          fallback={({ error, reset }) => (
            <div role="alert">
              <span>failed: {error.message}</span>
              <button type="button" onClick={reset}>
                retry
              </button>
            </div>
          )}
        >
          <UnstableChild shouldThrow />
        </ErrorBoundary>,
      )

      expect(screen.getByRole('alert')).toHaveTextContent('failed: render boom')
      expect(onError).toHaveBeenCalledTimes(1)

      rerender(
        <ErrorBoundary
          resetKey="item-2"
          onError={onError}
          fallback={({ error }) => <div role="alert">{error.message}</div>}
        >
          <UnstableChild shouldThrow={false} />
        </ErrorBoundary>,
      )

      expect(screen.getByText('healthy content')).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })

  it('recovers when fallback calls reset()', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let broken = true

    function Flaky() {
      if (broken) throw new Error('transient')
      return <p>recovered</p>
    }

    try {
      render(
        <ErrorBoundary
          fallback={({ reset }) => (
            <button
              type="button"
              onClick={() => {
                broken = false
                reset()
              }}
            >
              retry
            </button>
          )}
        >
          <Flaky />
        </ErrorBoundary>,
      )

      fireEvent.click(screen.getByRole('button', { name: 'retry' }))
      expect(screen.getByText('recovered')).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
