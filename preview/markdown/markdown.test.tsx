import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Markdown } from './markdown'

it('renders GFM, distinguishes inline and block code, and keeps intentional blank lines', async () => {
  const source = [
    '## Notes',
    '',
    'A ~range~ and ~~update~~ with `inline`.',
    '',
    '| Month | Count |',
    '| --- | ---: |',
    '| April | 2 |',
    '',
    '```javascript',
    'const n = 1',
    '',
    '```',
  ].join('\n')
  const { container, rerender } = render(<Markdown>{source}</Markdown>)
  await screen.findByRole('heading', { name: 'Notes' })
  expect(screen.getByRole('table')).toHaveTextContent('April')
  expect(container.querySelector('del')).toHaveTextContent('update')
  expect(container).toHaveTextContent('~range~')
  expect(container.querySelector('p code')).toHaveTextContent('inline')
  expect(screen.getByRole('region', { name: 'javascript' }).textContent).toBe('const n = 1\n')
  expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument()
  rerender(<Markdown copyableCodeBlocks={false}>{source}</Markdown>)
  expect(screen.queryByRole('button', { name: 'Copy code' })).not.toBeInTheDocument()
})

it('keeps links constrained and replaces image requests with alt text', async () => {
  const source = [
    '[Docs](/docs) [Web](https://example.com) [Part](#part)',
    '[Script](javascript:alert) [Data](data:text/html,bad) [Protocol](//example.org)',
    '[Credentials](https://user:pass@example.com) ![Photo](https://example.com/a)',
    '<img src="https://example.com/b">',
  ].join('\n')
  const { container } = render(<Markdown breakNewLines>{source}</Markdown>)
  await screen.findByRole('link', { name: 'Docs' })
  expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
    '/docs',
    'https://example.com',
    '#part',
  ])
  expect(screen.getByRole('link', { name: 'Web' })).toHaveAttribute('rel', 'noopener noreferrer')
  expect(container).toHaveTextContent('Photo')
  expect(container.querySelector('img')).toBeNull()
  expect(container.querySelector('br')).toBeInTheDocument()
})
