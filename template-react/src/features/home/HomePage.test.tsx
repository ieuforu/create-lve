import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Toaster } from '#/components/ui/toast'

import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('renders the starter and shows a toast from a UI primitive', async () => {
    render(
      <>
        <HomePage />
        <Toaster />
      </>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start building.')

    fireEvent.click(screen.getByRole('button', { name: 'Show a toast' }))
    expect(await screen.findByText('Everything is wired up.')).toBeInTheDocument()
  })
})
