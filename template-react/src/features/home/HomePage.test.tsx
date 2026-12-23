import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'

import { HomePage } from './HomePage'

it('presents the starter title and description', () => {
  render(<HomePage />)

  const main = within(screen.getByRole('main'))
  expect(main.getByRole('heading', { level: 1 })).toHaveTextContent('React + Vite')
  expect(main.getByText(/TypeScript and Tailwind CSS/)).toBeInTheDocument()
})
