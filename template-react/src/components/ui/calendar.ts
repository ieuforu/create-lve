// UTC midnights are an arithmetic coordinate for YYYY-MM-DD, never the user's instant.
export const day = 86_400_000
export const firstDay = Date.parse('0001-01-01')
export const lastDay = Date.parse('9999-12-31')

export function dayKey(time: number) {
  return new Date(time).toISOString().slice(0, 10)
}

export function parseDay(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return
  const time = Date.parse(value)
  if (time >= firstDay && time <= lastDay && dayKey(time) === value) return time
}

export function localToday() {
  const now = new Date()
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
}

export function weekStart(time: number) {
  return time - new Date(time).getUTCDay() * day
}

export function monthStart(time: number) {
  return time - (new Date(time).getUTCDate() - 1) * day
}

export function moveMonth(time: number, delta: number) {
  const date = new Date(time)
  const target = date.getUTCMonth() + delta
  const start = date.setUTCMonth(target, 1)
  const end = date.setUTCMonth(date.getUTCMonth() + 1, 0)
  return Math.min(start + time - monthStart(time), end)
}

export function moveDay(time: number, key: string, shift: boolean) {
  switch (key) {
    case 'ArrowLeft':
      return time - day
    case 'ArrowRight':
      return time + day
    case 'ArrowUp':
      return time - 7 * day
    case 'ArrowDown':
      return time + 7 * day
    case 'Home':
      return weekStart(time)
    case 'End':
      return weekStart(time) + 6 * day
    case 'PageUp':
      return moveMonth(time, shift ? -12 : -1)
    case 'PageDown':
      return moveMonth(time, shift ? 12 : 1)
  }
}
