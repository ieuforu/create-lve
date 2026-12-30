import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { Icon } from './icon'

it('keeps decorative icons out of an action’s accessible name', () => {
  render(
    <button type="button">
      <Icon name="check" />
      Save
    </button>,
  )
  const svg = screen.getByRole('button', { name: 'Save' }).querySelector('svg')
  expect(svg).toHaveAttribute('aria-hidden', 'true')
  expect(svg).not.toHaveAttribute('data-no-autosize')
  expect(screen.queryByRole('img')).toBeNull()
})

it('keeps a named icon legible at small sizes and respects an explicit size', () => {
  const { rerender } = render(<Icon name="search" label="Search" size={14} />)
  const icon = screen.getByRole('img', { name: 'Search' })
  expect(icon).toHaveAttribute('width', '14')
  expect(icon).toHaveAttribute('data-no-autosize')
  const smallStroke = Number(icon.getAttribute('stroke-width'))
  expect((smallStroke * 14) / 24).toBeGreaterThanOrEqual(1)
  rerender(<Icon name="search" label="Search" size={24} />)
  expect(Number(icon.getAttribute('stroke-width'))).toBeLessThan(smallStroke)
})
