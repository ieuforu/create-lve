import { describe, expect, it } from '@rstest/core'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import { RouteErrorFallback } from './RootLayout'
import { routes } from './routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('routes', () => {
  it('renders the home page at /', async () => {
    renderAt('/')
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe('Start building.')
  })

  it('renders the 404 page for unknown paths', async () => {
    renderAt('/does-not-exist')
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe('404 Not Found')
  })

  it('recovers from a failed loader when the user retries', async () => {
    let attempts = 0
    const router = createMemoryRouter([
      {
        path: '/',
        HydrateFallback: () => null,
        ErrorBoundary: RouteErrorFallback,
        loader: () => {
          attempts += 1
          if (attempts === 1) throw new Error('Network down')
          return null
        },
        Component: () => <h1>Recovered</h1>,
      },
    ])
    render(<RouterProvider router={router} />)

    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe(
      'Something went wrong',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Recovered' })).not.toBeNull()
    expect(attempts).toBe(2)
  })
})
