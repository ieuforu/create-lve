import { fireEvent, render, screen } from '@testing-library/react'
import { createRef, useState } from 'react'
import { expect, it, vi } from 'vitest'

import { Input } from './input'
import { Textarea } from './textarea'
import { TextLink } from './text-link'

it('keeps the bare input, native ref and field attributes for simple uses', () => {
  const ref = createRef<HTMLInputElement>()
  const update = vi.fn()
  const { container } = render(
    <Input ref={ref} name="contact" type="email" onValueChange={update} />,
  )
  const field = screen.getByRole('textbox')
  expect(container.firstElementChild).toBe(field)
  expect(ref.current).toBe(field)
  expect(field).toHaveAttribute('name', 'contact')
  fireEvent.change(field, { target: { value: 'hi@example.com' } })
  expect(update).toHaveBeenCalledWith('hi@example.com', expect.anything())
})

it('lets the caller clear a controlled field, returns focus and never submits the form', () => {
  const submit = vi.fn()
  function Search() {
    const [query, setQuery] = useState('one')
    return (
      <form onSubmit={submit}>
        <Input
          aria-label="Find"
          type="search"
          name="query"
          value={query}
          onValueChange={setQuery}
          onClear={() => setQuery('')}
          clearLabel="Clear search"
          startAdornment="Prefix"
          endAdornment="Suffix"
        />
      </form>
    )
  }
  render(<Search />)
  const field = screen.getByRole('searchbox', { name: 'Find' })
  expect(screen.getByText('Prefix')).toBeInTheDocument()
  expect(screen.getByText('Suffix')).toBeInTheDocument()
  const button = screen.getByRole('button', { name: 'Clear search' })
  button.focus()
  fireEvent.click(button)
  expect(field).toHaveFocus()
  expect(field).toHaveValue('')
  expect(screen.queryByRole('button')).toBeNull()
  expect(submit).not.toHaveBeenCalled()
  fireEvent.change(field, { target: { value: 'two' } })
  expect(screen.getByRole('button')).toHaveAccessibleName('Clear search')
})

it('does not present a clear action on disabled, read-only or empty controls', () => {
  const clear = vi.fn()
  render(
    <>
      <Input disabled value="one" onClear={clear} />
      <Input readOnly value="two" onClear={clear} />
      <Input value="" onValueChange={vi.fn()} onClear={clear} />
    </>,
  )
  expect(screen.queryByRole('button')).toBeNull()
})

it('clamps auto growth to at least rows and allows switching back to manual resizing', () => {
  const { rerender } = render(<Textarea rows={5} maxRows={2} autoResize />)
  const field = screen.getByRole('textbox')
  expect(field).toHaveAttribute('rows', '5')
  expect(field).toHaveClass('field-sizing-content', 'resize-none')
  expect(field.style.maxHeight).toContain('5lh')
  fireEvent.change(field, { target: { value: 'one\ntwo' } })
  rerender(<Textarea rows={2} />)
  expect(field).toHaveClass('resize-y')
  expect(field.style.maxHeight).toBe('')
  expect(field).toHaveValue('one\ntwo')
})

it('uses a native inline link and lets callers override the primary underline default', () => {
  const { rerender } = render(<TextLink href="#details">Learn more</TextLink>)
  const link = screen.getByRole('link', { name: 'Learn more' })
  expect(link).toHaveAttribute('href', '#details')
  expect(link).toHaveClass('text-inherit', 'underline')
  rerender(
    <TextLink href="#details" primary>
      Learn more
    </TextLink>,
  )
  expect(link).toHaveClass('text-brand-text')
  expect(link).not.toHaveClass('underline')
  rerender(
    <TextLink href="#details" primary underline>
      Learn more
    </TextLink>,
  )
  expect(link).toHaveClass('underline')
})

it('keeps link metadata while protecting new tabs from opener access', () => {
  render(
    <TextLink href="https://example.org" target="_BLANK" rel="opener nofollow">
      More
    </TextLink>,
  )
  expect(screen.getByRole('link')).toHaveAttribute('rel', 'nofollow noopener noreferrer')
})

it('selects existing contents once and keeps forwarded refs usable', () => {
  const field = createRef<HTMLInputElement>()
  const { rerender } = render(<Input ref={field} defaultValue="Chapter one" autoSelect />)
  expect(field.current).toHaveFocus()
  expect(field.current?.selectionStart).toBe(0)
  expect(field.current?.selectionEnd).toBe(11)
  field.current?.setSelectionRange(2, 2)
  rerender(<Input ref={field} defaultValue="Chapter one" autoSelect />)
  expect(field.current?.selectionEnd).toBe(2)

  const cleanup = vi.fn()
  const attach = vi.fn(() => cleanup)
  rerender(<Textarea ref={attach} defaultValue="One two" autoSelect />)
  const notes = screen.getByRole<HTMLTextAreaElement>('textbox')
  expect(attach).toHaveBeenCalledWith(notes)
  expect(notes.selectionStart).toBe(0)
  expect(notes.selectionEnd).toBe(7)
  rerender(<Textarea />)
  expect(cleanup).toHaveBeenCalledTimes(1)
})

it('selects words at the edges without stealing clicks from embedded actions', () => {
  const { rerender } = render(
    <Input
      defaultValue="  Étude one"
      startAdornment="From"
      endAdornment={<button type="button">Go</button>}
    />,
  )
  const input = screen.getByRole<HTMLInputElement>('textbox')
  fireEvent.mouseDown(screen.getByText('Go'))
  expect(input).not.toHaveFocus()
  fireEvent.mouseDown(screen.getByText('From'), { detail: 2, clientX: -10 })
  expect(input).toHaveFocus()
  expect(input.value.slice(input.selectionStart!, input.selectionEnd!)).toBe('Étude')
  rerender(<Input type="email" startAdornment="From" />)
  fireEvent.mouseDown(screen.getByText('From'), { detail: 2 })
  expect(input).toHaveFocus()
})

it('opens absolute web links in a protected tab unless the caller opts out', () => {
  const href = 'https://example.org'
  const { rerender } = render(<TextLink href={href}>Read</TextLink>)
  const link = screen.getByRole('link')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  rerender(
    <TextLink href={href} external={false}>
      Read
    </TextLink>,
  )
  expect(link).not.toHaveAttribute('target')
  rerender(
    <TextLink href={href} target="_self">
      Read
    </TextLink>,
  )
  expect(link).toHaveAttribute('target', '_self')
  expect(link).not.toHaveAttribute('rel')
})

it('defaults to three lines and clamps malformed row counts', () => {
  const { rerender } = render(<Textarea />)
  const field = screen.getByRole('textbox')
  expect(field).toHaveAttribute('rows', '3')
  rerender(<Textarea rows={Infinity} autoResize maxRows={1} />)
  expect(field).toHaveAttribute('rows', '3')
  expect(field.style.minHeight).toContain('3lh')
  expect(field.style.maxHeight).toContain('3lh')
})

it('keeps optical alignment and shape on the field surface with and without adornments', () => {
  const { rerender } = render(<Input pill opticallyAlign="end" gutterSize="xs" />)
  const plain = screen.getByRole('textbox')
  expect(plain).toHaveClass('rounded-full', '-me-(--field-gutter)', '[--field-gutter:0.5rem]')
  expect(plain).not.toHaveAttribute('gutterSize')
  rerender(<Input startAdornment="From" opticallyAlign="start" gutterSize="lg" />)
  const adorned = screen.getByRole('textbox')
  expect(adorned.parentElement).toHaveClass(
    'rounded-md',
    '-ms-(--field-gutter)',
    '[--field-gutter:0.875rem]',
  )
  expect(adorned).not.toHaveClass('-ms-(--field-gutter)')
})
