import { describe, expect, it, rs } from '@rstest/core'
import { fireEvent, render, screen } from '@testing-library/react'

import { MintShowcase } from './MintShowcase'

describe('MintShowcase', () => {
  it('renders foundations, syncs live brand seed CSS, switches playground tabs, and isolates local faults', () => {
    const consoleErrorSpy = rs.spyOn(console, 'error').mockImplementation(() => {})

    try {
      const { unmount } = render(<MintShowcase />)

      expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
        'Quiet tokens.Tactile primitives.',
      )
      expect(document.getElementById('mint-live-theme-seed')).toBeNull()

      // Live createTheme + themeToCss injection
      fireEvent.click(screen.getByRole('button', { name: 'Cobalt' }))
      const liveStyle = document.getElementById('mint-live-theme-seed')
      expect(liveStyle).not.toBeNull()
      expect(liveStyle?.textContent).toContain('--brand: light-dark(#2563eb, #60a5fa);')

      // Playground tab switching updates live JSX snippet
      fireEvent.click(screen.getByRole('tab', { name: 'Badge' }))
      expect(screen.getByText('<Badge variant="brand" dot>Mint token</Badge>')).not.toBeNull()

      // Dialog portal interaction
      fireEvent.click(screen.getByRole('button', { name: 'Open Dialog' }))
      expect(screen.getByText('Publish release v0.13.0')).not.toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      // Local ErrorBoundary fault & recovery
      fireEvent.click(screen.getByRole('button', { name: 'Simulate fault' }))
      expect(screen.getByRole('alert').textContent).toContain('Subtree caught fault')

      fireEvent.click(screen.getByRole('button', { name: 'Recover subtree' }))
      expect(screen.getByText(/Subtree healthy/)).not.toBeNull()

      unmount()
      expect(document.getElementById('mint-live-theme-seed')).toBeNull()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
