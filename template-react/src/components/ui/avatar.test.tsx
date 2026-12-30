import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { Avatar } from './avatar'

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
