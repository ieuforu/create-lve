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
    badgeVariants({ variant: 'secondary', size: 'md', pill: false, align: 'box' }),
  )
})
