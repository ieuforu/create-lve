import { afterEach, expect, it, vi } from 'vitest'
import { cancel, resume, start, tasks } from './tasks'
import { readStream } from './transport'

vi.mock('./transport', () => ({ readStream: vi.fn() }))
const stream = vi.mocked(readStream)

afterEach(() => {
  cancel('a')
  cancel('b')
  stream.mockReset()
  vi.unstubAllGlobals()
})

// Deliberately yield a late chunk even if the transport was aborted.
function delayedStream() {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const closed = vi.fn()
  stream.mockImplementationOnce(async function* () {
    try {
      yield { seq: 1, text: '旧' }
      await gate
      yield { seq: 2, text: '迟到' }
    } finally {
      closed()
    }
  })
  return async () => {
    release()
    await vi.waitFor(() => expect(closed).toHaveBeenCalledOnce())
  }
}

it('keeps already received text on cancel and ignores late chunks', async () => {
  const release = delayedStream()
  start('a', 'first', 'base')
  await vi.waitFor(() => expect(tasks.a.getState().seq).toBe(1))
  cancel('a')
  const snapshot = tasks.a.getState()
  expect(snapshot).toMatchObject({ status: 'cancelled', text: '旧', seq: 1 })
  expect(stream.mock.calls[0]?.[2].aborted).toBe(true)
  await release()
  expect(tasks.a.getState()).toBe(snapshot)
})

it('replaces only the selected room while another stream continues', async () => {
  const releaseA = delayedStream()
  const releaseB = delayedStream()
  stream.mockImplementationOnce(async function* () {
    yield { seq: 1, text: '新' }
  })
  start('a', 'first', 'base')
  start('b', 'parallel', 'base')
  await vi.waitFor(() => expect(tasks.b.getState().seq).toBe(1))
  start('a', 'second', 'base')
  await vi.waitFor(() => expect(tasks.a.getState().status).toBe('done'))
  await releaseA()
  expect(stream.mock.calls[0]?.[2].aborted).toBe(true)
  expect(tasks.a.getState()).toEqual({ prompt: 'second', status: 'done', seq: 1, text: '新' })
  expect(tasks.b.getState().status).toBe('running')
  await releaseB()
  expect(tasks.b.getState()).toMatchObject({ status: 'done', seq: 2, text: '旧迟到' })
})

it('batches live chunks and resumes from the last received sequence after a cut', async () => {
  const schedule = vi.fn(() => 7)
  const unschedule = vi.fn()
  vi.stubGlobal('requestAnimationFrame', schedule)
  vi.stubGlobal('cancelAnimationFrame', unschedule)
  stream.mockImplementationOnce(async function* () {
    yield { seq: 1, text: '一' }
    yield { seq: 2, text: '二' }
    throw new Error('cut')
  })
  stream.mockImplementationOnce(async function* () {
    yield { seq: 3, text: '三' }
  })

  start('a', 'count', 'live')
  await vi.waitFor(() => expect(tasks.a.getState().status).toBe('interrupted'))
  expect(schedule).toHaveBeenCalledOnce()
  expect(unschedule).toHaveBeenCalledWith(7)
  expect(tasks.a.getState()).toMatchObject({ seq: 2, text: '一二' })
  resume('a')
  resume('a')
  await vi.waitFor(() => expect(tasks.a.getState().status).toBe('done'))
  expect(stream).toHaveBeenCalledTimes(2)
  expect(stream.mock.calls[1]?.[1]).toBe(2)
  expect(tasks.a.getState()).toEqual({ prompt: 'count', status: 'done', seq: 3, text: '一二三' })
})
