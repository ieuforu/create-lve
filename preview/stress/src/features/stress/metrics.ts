import type { Room } from './model'
import { tasks } from './tasks'

// Constant space. Count committed row/output effects, not render attempts or paints.
const counts = { row: 0, output: 0 }
export function commit(kind: keyof typeof counts) {
  counts[kind]++
}
Object.assign(window, {
  __stress: {
    stats: () => ({ ...counts }),
    task(room: Room) {
      const { status, seq } = tasks[room].getState()
      return { status, seq }
    },
  },
})
