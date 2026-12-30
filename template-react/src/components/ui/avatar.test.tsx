import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { Avatar, AvatarGroup } from './avatar'

afterEach(() => {
  vi.restoreAllMocks()
})

it('preserves first and last graphemes while exposing the full name only once', () => {
  const { rerender } = render(<Avatar name="éva Lin 👩‍💻" initialsCount={2} size={48} />)
  const avatar = screen.getByRole('img', { name: 'éva Lin 👩‍💻' })
  expect(avatar).toHaveTextContent('É👩‍💻')
  expect(avatar).toHaveStyle({ width: '48px', height: '48px' })
  rerender(<Avatar name="林晓" decorative />)
  expect(avatar).toHaveTextContent('林')
  expect(avatar).toHaveAttribute('aria-hidden', 'true')
  expect(screen.queryByRole('img')).toBeNull()
})

it('prioritizes a custom icon over a compact count, then initials', () => {
  const { rerender } = render(<Avatar name="Team" icon={<span>★</span>} overflowCount={1000} />)
  expect(screen.getByRole('img')).toHaveTextContent('★')
  rerender(<Avatar name="1000 more people" overflowCount={1000} />)
  expect(screen.getByRole('img', { name: '1000 more people' })).toHaveTextContent('+1k')
  rerender(<Avatar name="Team" overflowCount={0} />)
  expect(screen.getByRole('img')).toHaveTextContent('T')
})

it('keeps the fallback until load, and ignores late events from a previous source', () => {
  const { rerender } = render(<Avatar name="Ada Lovelace" src="/ada.jpg" />)
  const avatar = screen.getByRole('img')
  const first = screen.getByAltText('')
  expect(avatar).toHaveTextContent('A')
  fireEvent.error(first)
  expect(avatar).toHaveTextContent('A')
  rerender(<Avatar name="Ada Lovelace" src="/new.jpg" />)
  fireEvent.load(first)
  expect(avatar).toHaveTextContent('A')
  fireEvent.load(screen.getByAltText(''))
  expect(avatar).toHaveTextContent(/^$/)
  rerender(<Avatar name="Ada Lovelace" src="/ada.jpg" />)
  expect(avatar).toHaveTextContent('A')
  fireEvent.load(screen.getByAltText(''))
  expect(avatar).toHaveTextContent(/^$/)
})

it('recognizes a complete image even when the load event fired before mount', () => {
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(128)
  render(<Avatar name="Ada" src="/cached.jpg" />)
  expect(screen.getByRole('img', { name: 'Ada' })).toHaveTextContent(/^$/)
})

it('keeps reading order, names and fallbacks stable when the visual stack flips', () => {
  const group = (stack: 'start' | 'end') => (
    <AvatarGroup aria-label="Reviewers" size={36} stack={stack} dir="rtl">
      <Avatar name="林晓" />
      {null}
      <Avatar name="Ana" src="/missing.jpg" size={32} />
      <Avatar name="8 more" overflowCount={8} />
    </AvatarGroup>
  )
  const { rerender } = render(group('start'))
  const reviewers = screen.getByRole('group', { name: 'Reviewers' })
  expect(reviewers).toHaveAttribute('dir', 'rtl')
  const before = screen.getAllByRole('img')
  const layer = (index: number) => Number(before[index]?.parentElement?.style.zIndex)
  expect(layer(0)).toBeGreaterThan(layer(1))
  expect(layer(1)).toBeGreaterThan(layer(2))
  expect(before.map((item) => item.getAttribute('aria-label'))).toEqual(['林晓', 'Ana', '8 more'])
  expect(before.map((item) => item.style.width)).toEqual(['36px', '32px', '36px'])
  fireEvent.error(screen.getByAltText(''))
  expect(reviewers).toHaveTextContent('林A+8')
  rerender(group('end'))
  expect(reviewers).toHaveAttribute('data-stack', 'end')
  expect(layer(0)).toBeLessThan(layer(1))
  expect(layer(1)).toBeLessThan(layer(2))
  screen.getAllByRole('img').forEach((node, i) => expect(node).toBe(before[i]))
})

it('ignores invalid diameters and confines group sizing to descendants', () => {
  render(
    <>
      <AvatarGroup size={42}>
        <Avatar name="Member" size={-1} />
      </AvatarGroup>
      <AvatarGroup size={Infinity}>
        <Avatar name="Guest" />
      </AvatarGroup>
      <Avatar name="Outside" />
    </>,
  )
  expect(screen.getAllByRole('img').map((el) => el.style.height)).toEqual(['42px', '', ''])
})
