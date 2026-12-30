import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { CodeBlock } from './code-block'

afterEach(() => {
  vi.unstubAllGlobals()
  window.getSelection()?.removeAllRanges()
})

it('keeps the manual copy selection until the selection leaves the code', async () => {
  vi.stubGlobal('navigator', {})
  const source = 'const n = 42'
  const { container } = render(<CodeBlock language="typescript">{source}</CodeBlock>)
  fireEvent.click(screen.getByRole('button', { name: 'Copy code' }))
  expect(window.getSelection()?.toString()).toBe(source)
  await act(async () => {
    await vi.dynamicImportSettled()
  })
  expect(window.getSelection()?.toString()).toBe(source)
  expect(container.querySelector('[data-token]')).toBeNull()
  window.getSelection()?.removeAllRanges()
  fireEvent(document, new Event('selectionchange'))
  await waitFor(() =>
    expect(container.querySelector('[data-token="number"]')).toHaveTextContent('42'),
  )
})

it('renders the latest source as text before and after the language loads', async () => {
  const source = 'const value = "<img src=x />"\n'
  const { container, rerender } = render(<CodeBlock language="javascript">old</CodeBlock>)
  rerender(
    <CodeBlock language="typescript" title="example.ts">
      {source}
    </CodeBlock>,
  )
  const region = screen.getByRole('region', { name: 'example.ts' })
  expect(region).not.toHaveAttribute('tabindex')
  expect(region.textContent).toBe(source)
  await waitFor(() =>
    expect(region.querySelector('[data-token="keyword"]')).toHaveTextContent('const'),
  )
  expect(region.textContent).toBe(source)
  expect(container.querySelector('img')).toBeNull()
  rerender(
    <CodeBlock language="unknown-lang" copyable={false} wrap>
      {source}
    </CodeBlock>,
  )
  expect(screen.queryByRole('button')).toBeNull()
  expect(region).not.toHaveAttribute('tabindex')
  expect(region).toHaveClass('whitespace-pre-wrap')
  expect(region.textContent).toBe(source)
})

it('copies whitespace and punctuation verbatim and clears feedback on source changes', async () => {
  const source = ' \tA < B && B > C\n'
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const { rerender } = render(<CodeBlock>{source}</CodeBlock>)
  fireEvent.click(screen.getByRole('button', { name: 'Copy code' }))
  await screen.findByText('Copied')
  expect(writeText).toHaveBeenCalledWith(source)
  rerender(<CodeBlock>updated</CodeBlock>)
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('deduplicates clicks while copying and showing success but lets a new snippet copy', async () => {
  let finish!: () => void
  const request = new Promise<void>((resolve) => {
    finish = resolve
  })
  const writeText = vi.fn(() => request)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const { rerender } = render(<CodeBlock>old</CodeBlock>)
  const copy = screen.getByRole('button', { name: 'Copy code' })
  fireEvent.click(copy)
  fireEvent.click(copy)
  await act(async () => finish())
  expect(screen.getByRole('status')).toHaveTextContent('Copied')
  fireEvent.click(copy)
  expect(writeText).toHaveBeenCalledTimes(1)
  rerender(<CodeBlock>updated</CodeBlock>)
  await act(async () => {
    fireEvent.click(copy)
  })
  expect(writeText).toHaveBeenLastCalledWith('updated')
})

it('selects just the code when clipboard access is unavailable', async () => {
  vi.stubGlobal('navigator', {})
  const source = 'const text = "hello"'
  render(<CodeBlock title="test.ts">{source}</CodeBlock>)
  fireEvent.click(screen.getByRole('button', { name: 'Copy code' }))
  await screen.findByText('Selected')
  expect(window.getSelection()?.toString()).toBe(source)
})

it('does not select a replacement snippet after a late clipboard rejection', async () => {
  let reject!: (reason: Error) => void
  const write = new Promise<void>((_, fail) => {
    reject = fail
  })
  vi.stubGlobal('navigator', { clipboard: { writeText: () => write } })
  const { rerender } = render(<CodeBlock>old source</CodeBlock>)
  fireEvent.click(screen.getByRole('button', { name: 'Copy code' }))
  rerender(<CodeBlock>new source</CodeBlock>)
  await act(async () => reject(new Error('Denied')))
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
  expect(window.getSelection()?.toString()).toBe('')
})

it('only adds a tab stop while code overflows horizontally', () => {
  let measure!: () => void
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        measure = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  render(<CodeBlock>scrollable</CodeBlock>)
  const pre = screen.getByRole('region')
  Object.defineProperty(pre, 'scrollWidth', { value: 300 })
  Object.defineProperty(pre, 'clientWidth', { configurable: true, value: 100 })
  act(measure)
  expect(pre).toHaveAttribute('tabindex', '0')
  Object.defineProperty(pre, 'clientWidth', { value: 300 })
  act(measure)
  expect(pre).not.toHaveAttribute('tabindex')
})
