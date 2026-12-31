import { queryOptions } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import { apiGetRequired } from './http'
import { queryClient } from './queryClient'

function itemQuery(id: string, fetch: typeof globalThis.fetch) {
  return queryOptions({
    queryKey: ['items', id],
    queryFn: ({ signal }) =>
      apiGetRequired<{ id: string } | null>('items/' + id, {
        prefix: 'https://example.test/api',
        fetch,
        signal,
      }),
  })
}

afterEach(() => queryClient.clear())

it('shares a fresh loader result with the feature and refreshes after invalidation', async () => {
  const fetch = vi.fn(async () => Response.json({ id: 'a' }))
  const item = itemQuery('a', fetch)
  await queryClient.query({ ...item, staleTime: 'static' })
  await expect(queryClient.query(itemQuery('a', fetch))).resolves.toEqual({ id: 'a' })
  expect(fetch).toHaveBeenCalledTimes(1)
  await queryClient.invalidateQueries({ queryKey: ['items'] })
  await queryClient.query(item)
  expect(fetch).toHaveBeenCalledTimes(2)
})

it('rejects a missing body without retrying and accepts a JSON null on recovery', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json(null))
  const item = itemQuery('a', fetch)
  await expect(queryClient.query(item)).rejects.toThrow('Expected a JSON response body')
  expect(fetch).toHaveBeenCalledTimes(1)
  await expect(queryClient.query(item)).resolves.toBeNull()
})

it('propagates cancellation to the transport and keeps the previous successful snapshot', async () => {
  let notify!: (signal: AbortSignal) => void
  const started = new Promise<AbortSignal>((resolve) => {
    notify = resolve
  })
  const item = itemQuery(
    'a',
    (input) =>
      new Promise<Response>((_, reject) => {
        const { signal } = input as Request
        signal.addEventListener('abort', () => reject(signal.reason), { once: true })
        notify(signal)
      }),
  )
  queryClient.setQueryData(item.queryKey, { id: 'a' })
  const pending = queryClient.query({ ...item, staleTime: 0 })
  const signal = await started
  await queryClient.cancelQueries({ queryKey: item.queryKey })
  await expect(pending).resolves.toEqual({ id: 'a' })
  expect(signal.aborted).toBe(true)
  expect(queryClient.getQueryData(item.queryKey)).toEqual({ id: 'a' })
  expect(queryClient.getQueryState(item.queryKey)?.status).toBe('success')
})
