import { createStore, type Store } from '#/lib/store'
import type { Mode, Room } from './model'
import { readStream } from './transport'

export type Task = {
  status: 'idle' | 'running' | 'interrupted' | 'cancelled' | 'done' | 'failed'
  text: string
  seq: number
  prompt: string
}

const idle: Task = { status: 'idle', text: '', seq: 0, prompt: '' }
export const tasks: Record<Room, Store<Task>> = {
  a: createStore(idle),
  b: createStore(idle),
  c: createStore(idle),
}

type Attempt = { mode: Mode; stop?: (reason: 'cancelled' | 'replaced') => void }
const attempts: Partial<Record<Room, Attempt>> = {}

export function start(room: Room, prompt: string, mode: Mode) {
  attempts[room]?.stop?.('replaced')
  void run(room, { ...idle, prompt }, mode)
}

export function cancel(room: Room) {
  attempts[room]?.stop?.('cancelled')
}

export function resume(room: Room) {
  const task = tasks[room].getState()
  const attempt = attempts[room]
  if (attempt && (task.status === 'interrupted' || task.status === 'failed')) {
    void run(room, task, attempt.mode)
  }
}

async function run(room: Room, { prompt, seq, text }: Task, mode: Mode) {
  const controller = new AbortController()
  const { signal } = controller
  let frame: number | undefined

  function publish(status: Task['status']) {
    tasks[room].setState({ status, prompt, seq, text })
  }

  // Finish from the received cursor, even when the last frame hasn't painted yet.
  function finish(status: 'done' | 'interrupted' | 'failed' | 'cancelled' | 'replaced') {
    if (frame !== undefined) cancelAnimationFrame(frame)
    attempts[room] = { mode }
    if (status !== 'replaced') publish(status)
  }

  attempts[room] = {
    mode,
    stop(reason) {
      controller.abort()
      finish(reason)
    },
  }
  publish('running')
  try {
    for await (const part of readStream(room, seq, signal)) {
      if (signal.aborted) return
      seq = part.seq
      text += part.text
      if (mode === 'base') publish('running')
      else {
        frame ??= requestAnimationFrame(() => {
          frame = undefined
          if (!signal.aborted) publish('running')
        })
      }
    }
    if (!signal.aborted) finish('done')
  } catch {
    if (!signal.aborted) finish(seq ? 'interrupted' : 'failed')
  }
}
