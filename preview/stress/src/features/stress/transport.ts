import type { Room } from './model'

type Chunk = { seq: number; text: string }

export async function* readStream(
  room: Room,
  after: number,
  signal: AbortSignal,
): AsyncGenerator<Chunk> {
  const response = await fetch(`/api/stream?room=${room}&after=${after}`, { signal })
  if (!response.ok) {
    await response.body?.cancel().catch(() => {})
    throw new Error(`HTTP ${response.status}`)
  }
  if (!response.body) throw new Error('Missing stream body')

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let pending = ''
  let last = after
  try {
    while (true) {
      const { value, done } = await reader.read()
      pending += decoder.decode(value, { stream: !done })
      const lines = pending.split('\n')
      pending = done ? '' : (lines.pop() ?? '')
      for (const line of lines) {
        signal.throwIfAborted()
        if (!line.trim()) continue
        const event: Partial<Chunk> & { done?: boolean } = JSON.parse(line)
        if (event.done === true) {
          if ('seq' in event || 'text' in event) throw new Error('Invalid stream event')
          return
        }
        const { seq, text } = event
        if (
          typeof seq !== 'number' ||
          !Number.isSafeInteger(seq) ||
          seq < 1 ||
          typeof text !== 'string'
        ) {
          throw new Error('Invalid stream event')
        }
        if (seq <= last) continue
        if (seq !== last + 1) throw new Error(`Missing stream event ${last + 1}`)
        last = seq
        yield { seq, text }
      }
      if (done) throw new Error('Stream ended before done')
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
