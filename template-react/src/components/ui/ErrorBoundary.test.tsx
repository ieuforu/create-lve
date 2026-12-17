import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

describe('ErrorBoundary', () => {
  it('isolates render failures, reports via onError, and invokes onReset before recovering on resetKey change', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onError = vi.fn()
    const events: string[] = []
    const onReset = vi.fn(() => {
      events.push('onReset')
    })

    function TrackedChild({ shouldThrow }: { shouldThrow: boolean }) {
      if (shouldThrow) {
        throw new Error('render boom')
      }
      events.push('child-render')
      return <p>healthy content</p>
    }

    try {
      const { rerender } = render(
        <ErrorBoundary
          resetKey="item-1"
          onError={onError}
          onReset={onReset}
          fallback={({ error, reset }) => (
            <div role="alert">
              <span>failed: {error.message}</span>
              <button type="button" onClick={reset}>
                retry
              </button>
            </div>
          )}
        >
          <TrackedChild shouldThrow />
        </ErrorBoundary>,
      )

      expect(screen.getByRole('alert')).toHaveTextContent('failed: render boom')
      expect(onError).toHaveBeenCalledTimes(1)
      expect(onReset).not.toHaveBeenCalled()

      rerender(
        <ErrorBoundary
          resetKey="item-2"
          onError={onError}
          onReset={onReset}
          fallback={({ error }) => <div role="alert">{error.message}</div>}
        >
          <TrackedChild shouldThrow={false} />
        </ErrorBoundary>,
      )

      expect(screen.getByText('healthy content')).toBeInTheDocument()
      expect(onReset).toHaveBeenCalledTimes(1)
      expect(events).toEqual(['onReset', 'child-render'])
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })

  it('recovers and invokes onReset when fallback calls reset()', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let broken = true
    const onReset = vi.fn(() => {
      broken = false
    })

    function Flaky() {
      if (broken) throw new Error('transient')
      return <p>recovered</p>
    }

    try {
      render(
        <ErrorBoundary
          onReset={onReset}
          fallback={({ reset }) => (
            <button type="button" onClick={reset}>
              retry
            </button>
          )}
        >
          <Flaky />
        </ErrorBoundary>,
      )

      fireEvent.click(screen.getByRole('button', { name: 'retry' }))
      expect(onReset).toHaveBeenCalledTimes(1)
      expect(screen.getByText('recovered')).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })

  it('normalizes non-Error throws and treats NaN resetKey as unchanged', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onError = vi.fn()
    const onReset = vi.fn()

    function ThrowsFalsy(): never {
      throw ''
    }

    try {
      const { rerender } = render(
        <ErrorBoundary
          resetKey={Number.NaN}
          onError={onError}
          onReset={onReset}
          fallback={({ error }) => <div role="alert">caught:{error.message}</div>}
        >
          <ThrowsFalsy />
        </ErrorBoundary>,
      )

      expect(screen.getByRole('alert')).toHaveTextContent('caught:')
      expect(onError.mock.calls[0]?.[0]).toBeInstanceOf(Error)

      rerender(
        <ErrorBoundary
          resetKey={Number.NaN}
          onError={onError}
          onReset={onReset}
          fallback={({ error }) => <div role="alert">caught:{error.message}</div>}
        >
          <ThrowsFalsy />
        </ErrorBoundary>,
      )

      expect(onReset).not.toHaveBeenCalled()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
