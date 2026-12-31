import { afterEach, expect, it, vi } from 'vitest'
import { readStream } from './transport'

afterEach(() => {
  vi.restoreAllMocks()
})

it('decodes split UTF-8 and skips replayed records when resuming', async () => {
  const bytes = new TextEncoder().encode(
    '{"seq":1,"text":"旧"}\r\n{"seq":2,"text":"中文"}\n{"seq":2,"text":"重复"}\n{"done":true}',
  )
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of bytes) controller.enqueue(Uint8Array.of(byte))
      controller.close()
    },
  })
  const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body))
  const { signal } = new AbortController()
  const stream = readStream('b', 1, signal)
  expect(await stream.next()).toEqual({ done: false, value: { seq: 2, text: '中文' } })
  expect((await stream.next()).done).toBe(true)
  expect(request).toHaveBeenCalledWith('/api/stream?room=b&after=1', { signal })
})

it.each([
  ['{"seq":3,"text":"丢失"}\n{"done":true}', 'Missing stream event 2'],
  ['{"seq":2,"text":42}', 'Invalid stream event'],
  ['{"seq":3,"text":"跳号","done":true}', 'Invalid stream event'],
  ['', 'Stream ended before done'],
])('preserves prior output and rejects an incomplete or invalid stream %j', async (tail, error) => {
  const response = new Response(`{"seq":1,"text":"首段"}\n${tail}`)
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)
  const stream = readStream('a', 0, new AbortController().signal)
  expect((await stream.next()).value).toEqual({ seq: 1, text: '首段' })
  await expect(stream.next()).rejects.toThrow(error)
  expect(response.body?.locked).toBe(false)
})

it('discards buffered records after cancellation', async () => {
  const response = new Response('{"seq":1,"text":"前"}\n{"seq":2,"text":"后"}\n{"done":true}\n')
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)
  const controller = new AbortController()
  const stream = readStream('c', 0, controller.signal)
  await stream.next()
  controller.abort()
  await expect(stream.next()).rejects.toBe(controller.signal.reason)
  expect(response.body?.locked).toBe(false)
})

it('propagates HTTP and stream read failures', async () => {
  const error = new Error('Disconnected')
  const failing = new ReadableStream({ start: (controller) => controller.error(error) })
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(failing))
  const { signal } = new AbortController()
  await expect(readStream('a', 0, signal).next()).rejects.toThrow('HTTP 503')
  await expect(readStream('a', 0, signal).next()).rejects.toBe(error)
})
