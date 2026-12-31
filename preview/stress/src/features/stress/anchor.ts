import { useLayoutEffect, useRef, useState } from 'react'
import type { Room } from './model'

// Across room changes keep only the reading position, never detached DOM nodes.
const positions: Partial<Record<Room, { id: string; offset: number }>> = {}
const selector = 'article[data-mid]'

function firstVisible(rows: NodeListOf<HTMLElement>, top: number) {
  let low = 0
  // When reading the streamed output, keep the last history row as a reference.
  let high = rows.length - 1
  while (low < high) {
    const mid = (low + high) >>> 1
    if (rows[mid]!.getBoundingClientRect().bottom <= top) low = mid + 1
    else high = mid
  }
  return rows[low]
}

export function useAnchor(room: Room) {
  const ref = useRef<HTMLDivElement>(null)
  const [following, setFollowing] = useState(() => !positions[room])
  const jump = useRef<() => void>(null)

  useLayoutEffect(() => {
    const feed = ref.current!
    let rows: NodeListOf<HTMLElement> | undefined
    let anchor: HTMLElement | null = null
    let expected = feed.scrollTop

    function capture() {
      if (feed.scrollTop === expected) return
      // Widening the viewport can shrink the document past the old scrollTop.
      // A browser clamp is not a request to start following the output.
      const max = feed.scrollHeight - feed.clientHeight
      if (positions[room] && expected > max + 1 && feed.scrollTop >= max - 1) return
      expected = feed.scrollTop
      const atBottom = feed.scrollHeight - feed.clientHeight - expected <= 2
      if (atBottom) {
        delete positions[room]
      } else {
        // The list grows by prepending. Rebuild the index only after that happens.
        if (!rows || rows[0] !== feed.querySelector(selector)) {
          rows = feed.querySelectorAll<HTMLElement>(selector)
        }
        const top = feed.getBoundingClientRect().top
        anchor = firstVisible(rows, top) ?? null
        if (anchor) {
          positions[room] = {
            id: anchor.dataset.mid!,
            offset: anchor.getBoundingClientRect().top - top,
          }
        }
      }
      setFollowing(atBottom)
    }

    function restore() {
      const saved = positions[room]
      if (!saved) {
        feed.scrollTop = feed.scrollHeight
      } else {
        if (!anchor?.isConnected) anchor = feed.querySelector(`article[data-mid="${saved.id}"]`)
        if (!anchor) return
        const offset = anchor.getBoundingClientRect().top - feed.getBoundingClientRect().top
        if (Math.abs(offset - saved.offset) > 0.5) feed.scrollTop += offset - saved.offset
      }
      expected = feed.scrollTop
    }

    jump.current = () => {
      delete positions[room]
      restore()
      setFollowing(true)
    }
    restore()
    feed.addEventListener('scroll', capture)
    const observer = new ResizeObserver(() => {
      // A user scroll may precede its scroll event. Read it before correcting layout.
      capture()
      restore()
    })
    observer.observe(feed)
    observer.observe(feed.firstElementChild!)
    return () => {
      observer.disconnect()
      feed.removeEventListener('scroll', capture)
      jump.current = null
    }
  }, [room])

  return { ref, following, jump: () => jump.current?.() }
}
