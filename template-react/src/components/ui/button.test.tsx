import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'

import { Button, ButtonLink, IconButton, buttonVariants } from './button'
import { Icon } from './icon'

it('keeps anchor behavior, ref and label composition while matching the button appearance', () => {
  const ref = createRef<HTMLAnchorElement>()
  const appearance = {
    variant: 'secondary',
    size: 'sm',
    pill: true,
    opticallyAlign: 'start',
  } as const
  render(
    <>
      <Button {...appearance}>Save</Button>
      <ButtonLink {...appearance} ref={ref} href="/files" download="report.csv">
        <Icon name="arrowRight" />
        Get {2} files
      </ButtonLink>
    </>,
  )
  const link = screen.getByRole('link', { name: 'Get 2 files' })
  expect(ref.current).toBe(link)
  expect(link).toHaveAttribute('href', '/files')
  expect(link).toHaveAttribute('download', 'report.csv')
  expect(link).not.toHaveAttribute('target')
  expect(link).toHaveClass('rounded-full', '-ms-(--button-gutter)')
  expect(link.className).toBe(screen.getByRole('button').className)
  expect(link.querySelector('span')).toHaveTextContent('Get 2 files')
})

it('opens absolute web links separately and allows explicit same-tab navigation', () => {
  const href = 'https://example.org/docs'
  const { rerender } = render(<ButtonLink href={href}>Docs</ButtonLink>)
  const link = screen.getByRole('link')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  rerender(
    <ButtonLink href={href} external={false}>
      Docs
    </ButtonLink>,
  )
  expect(link).not.toHaveAttribute('target')
  expect(link).not.toHaveAttribute('rel')
  rerender(
    <ButtonLink href={href} target="_self">
      Docs
    </ButtonLink>,
  )
  expect(link).toHaveAttribute('target', '_self')
  expect(link).not.toHaveAttribute('rel')
})

it('keeps existing link metadata and protects every new tab', () => {
  const { rerender } = render(
    <ButtonLink href="/docs" external rel="author opener NOOPENER">
      Read
    </ButtonLink>,
  )
  const link = screen.getByRole('link')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'author noopener noreferrer')
  rerender(
    <ButtonLink href="/docs" target="_BLANK">
      Read
    </ButtonLink>,
  )
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  rerender(
    <ButtonLink href="/docs" external target="_self" rel="help">
      Read
    </ButtonLink>,
  )
  expect(link).toHaveAttribute('target', '_self')
  expect(link).toHaveAttribute('rel', 'help')
})

it('disables link activation and removes the target until re-enabled', () => {
  const activate = vi.fn()
  const { rerender } = render(
    <ButtonLink href="#details" disabled tabIndex={0} onClick={activate} onAuxClick={activate}>
      Details
    </ButtonLink>,
  )
  const link = screen.getByRole('link')
  expect(link).toHaveAttribute('aria-disabled', 'true')
  expect(link).not.toHaveAttribute('href')
  expect(link).not.toHaveAttribute('tabindex')
  link.focus()
  expect(link).not.toHaveFocus()
  expect(fireEvent.click(link)).toBe(false)
  expect(fireEvent(link, new MouseEvent('auxclick', { bubbles: true, cancelable: true }))).toBe(
    false,
  )
  expect(activate).not.toHaveBeenCalled()
  rerender(
    <ButtonLink href="#details" onClick={activate}>
      Details
    </ButtonLink>,
  )
  expect(link).toHaveAttribute('href', '#details')
  expect(link).not.toHaveAttribute('aria-disabled')
  fireEvent.click(link)
  expect(activate).toHaveBeenCalledOnce()
})

it('keeps full-width buttons inside their container and preserves square icon buttons', () => {
  render(
    <>
      <Button block pill={false} opticallyAlign="end">
        Continue
      </Button>
      <IconButton aria-label="Close">
        <Icon name="close" />
      </IconButton>
    </>,
  )
  const next = screen.getByRole('button', { name: 'Continue' })
  expect(next).toHaveClass('w-full', 'rounded-md')
  expect(next).not.toHaveClass('-me-(--button-gutter)')
  expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('p-0')
  expect(buttonVariants({ opticallyAlign: 'end' })).toContain('-me-(--button-gutter)')
})

it('keeps one pending action and restores its original focusable label on reversal', () => {
  const submit = vi.fn()
  const view = (loading: boolean) => (
    <Button onClick={submit} loading={loading}>
      Sync
    </Button>
  )
  const { rerender } = render(view(false))
  const action = screen.getByRole('button', { name: 'Sync' })
  action.focus()
  rerender(view(true))
  expect(action).toHaveAttribute('aria-busy', 'true')
  fireEvent.click(action)
  expect(submit).not.toHaveBeenCalled()
  rerender(view(false))
  expect(screen.getByRole('button', { name: 'Sync' })).toHaveFocus()
  expect(action).not.toHaveAttribute('data-loading')
  fireEvent.click(action)
  expect(submit).toHaveBeenCalledOnce()
})
