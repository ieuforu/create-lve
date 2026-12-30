import { act, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'

import { useBreakpoint, type Breakpoint } from './useBreakpoint'

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.style.removeProperty('--breakpoint-xs')
  document.documentElement.style.removeProperty('--breakpoint-sm')
})

it('reads CSS units verbatim and switches listeners when the breakpoint changes', () => {
  const root = document.documentElement.style
  root.setProperty('--breakpoint-xs', '23.75rem')
  root.setProperty('--breakpoint-sm', '40rem')
  const xs = Object.assign(new EventTarget(), { matches: false })
  const sm = Object.assign(new EventTarget(), { matches: false })
  const stopXs = vi.spyOn(xs, 'removeEventListener')
  const stopSm = vi.spyOn(sm, 'removeEventListener')
  const match = vi.fn((query: string) => (query === '(min-width: 40rem)' ? sm : xs))
  vi.stubGlobal('matchMedia', match)

  const { result, rerender, unmount } = renderHook((name: Breakpoint) => useBreakpoint(name), {
    initialProps: 'xs' as Breakpoint,
  })
  expect(match).toHaveBeenCalledWith('(min-width: 23.75rem)')
  expect(result.current).toBe(false)

  act(() => {
    xs.matches = true
    xs.dispatchEvent(new Event('change'))
  })
  expect(result.current).toBe(true)
  rerender('sm')
  expect(match).toHaveBeenCalledWith('(min-width: 40rem)')
  expect(stopXs).toHaveBeenCalledWith('change', expect.any(Function))
  expect(result.current).toBe(false)
  unmount()
  expect(stopSm).toHaveBeenCalledWith('change', expect.any(Function))
})

it('renders the base behavior on the server without a browser', () => {
  vi.stubGlobal('window', undefined)
  function View() {
    return <span>{useBreakpoint('phone') ? 'wide' : 'base'}</span>
  }
  expect(renderToString(<View />)).toBe('<span>base</span>')
})
