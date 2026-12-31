export type Room = 'a' | 'b' | 'c'
export type Mode = 'base' | 'live'
export type Message = { id: string; author: 'user' | 'assistant'; text: string }
export const rooms: Room[] = ['a', 'b', 'c']
export const titles: Record<Room, string> = {
  a: '首屏性能分析',
  b: '离线同步方案',
  c: '移动端布局',
}
