import { QueryClient } from '@tanstack/react-query'
import { ApiError, NetworkError, TimeoutError } from './http'

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false
  if (error instanceof ApiError) {
    return error.status === 408 || error.status === 429 || error.status >= 500
  }
  return error instanceof NetworkError || error instanceof TimeoutError
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: shouldRetryQuery,
      refetchOnWindowFocus: false,
    },
  },
})
