import { Component, type ErrorInfo, type ReactNode } from 'react'

export interface ErrorBoundaryFallbackProps {
  error: Error
  reset: () => void
}

export interface ErrorBoundaryProps {
  /** Automatically clears a caught error whenever this identity changes (e.g. route or entity ID). */
  resetKey?: string | number
  onError?: (error: Error, info: ErrorInfo) => void
  /** Runs before re-rendering children when recovering via fallback `reset()` or a `resetKey` change. */
  onReset?: () => void
  fallback: (props: ErrorBoundaryFallbackProps) => ReactNode
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value))
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      error: toError(error),
    }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onError?.(toError(error), info)
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps, prevState: ErrorBoundaryState) {
    if (
      prevState.hasError &&
      this.state.hasError &&
      !Object.is(prevProps.resetKey, this.props.resetKey)
    ) {
      this.reset()
    }
  }

  reset = () => {
    if (this.state.hasError) {
      this.props.onReset?.()
    }
    this.setState({
      hasError: false,
      error: null,
    })
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return this.props.fallback({ error: this.state.error, reset: this.reset })
    }
    return this.props.children
  }
}
