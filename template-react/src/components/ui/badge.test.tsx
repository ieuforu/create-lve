import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { Badge, badgeVariants } from './badge'

it('keeps badge variants and the decorative dot out of the status label', () => {
  const options = { size: 'sm', variant: 'warning', align: 'text', pill: true } as const
  const { rerender } = render(
    <Badge role="status" {...options} dot>
      Needs review
    </Badge>,
  )
  const status = screen.getByRole('status')
  expect(status).toHaveTextContent('Needs review')
  expect(status.querySelector('[aria-hidden=true]')).toBeTruthy()
  expect(status.className).toBe(badgeVariants(options))
  for (const attr of ['size', 'align', 'pill', 'dot', 'variant'])
    expect(status).not.toHaveAttribute(attr)
  rerender(<Badge role="status">Published</Badge>)
  expect(status.querySelector('[aria-hidden=true]')).toBeNull()
  expect(status.className).toBe(
    badgeVariants({ variant: 'secondary', size: 'sm', pill: false, align: 'box' }),
  )
})

it('keeps adjacent text together so only outer icons get optical compensation', () => {
  const { rerender } = render(
    <Badge role="status">
      <svg />
      Open {3} files
      <svg />
    </Badge>,
  )
  const badge = screen.getByRole('status')
  expect(Array.from(badge.children, (el) => el.localName)).toEqual(['svg', 'span', 'svg'])
  expect(badge).toHaveTextContent('Open 3 files')
  rerender(
    <Badge role="status" aria-label="Done">
      <svg />
    </Badge>,
  )
  expect(badge.querySelector('svg:only-child')).toBeTruthy()
})

it('replaces the dot with a decorative spinner while busy and preserves the label', () => {
  const { rerender } = render(
    <Badge role="status" dot loading size="lg">
      Uploading
    </Badge>,
  )
  const badge = screen.getByRole('status')
  expect(badge).toHaveAttribute('aria-busy', 'true')
  expect(badge).not.toHaveAttribute('loading')
  expect(badge).toHaveTextContent('Uploading')
  expect(badge.children).toHaveLength(1)
  expect(badge.querySelector('[data-slot=spinner]')).toHaveAttribute('aria-hidden', 'true')
  expect(badge.querySelector('svg')).toHaveAttribute('width', '14')
  rerender(
    <Badge role="status" loading>
      Uploading
    </Badge>,
  )
  expect(badge.querySelector('svg')).toHaveAttribute('width', '12')
  rerender(
    <Badge role="status" dot>
      Uploaded
    </Badge>,
  )
  expect(badge.querySelector('svg')).toBeNull()
  expect(badge).not.toHaveAttribute('aria-busy')
  expect(badge).toHaveTextContent('Uploaded')
})
