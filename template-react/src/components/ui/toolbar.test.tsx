import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { Toolbar, ToolbarButton, ToolbarSeparator } from './toolbar'

it('uses one tab stop and moves across the separator without activating a command', async () => {
  const copy = vi.fn()
  render(
    <Toolbar aria-label="Selection">
      <ToolbarButton>Cut</ToolbarButton>
      <ToolbarButton disabled focusableWhenDisabled={false}>
        Paste
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton onClick={copy}>Copy</ToolbarButton>
    </Toolbar>,
  )
  const cut = screen.getByRole('button', { name: 'Cut' })
  const last = screen.getByRole('button', { name: 'Copy' })
  expect(cut).toHaveAttribute('tabindex', '0')
  expect(last).toHaveAttribute('tabindex', '-1')
  cut.focus()
  fireEvent.keyDown(cut, { key: 'ArrowRight' })
  await waitFor(() => expect(last).toHaveFocus())
  expect(copy).not.toHaveBeenCalled()
  fireEvent.click(last)
  expect(copy).toHaveBeenCalledOnce()
  fireEvent.keyDown(last, { key: 'ArrowRight' })
  await waitFor(() => expect(cut).toHaveFocus())
})

it('retains vertical keyboard navigation and blocks disabled actions', async () => {
  const save = vi.fn()
  render(
    <Toolbar aria-label="Document" orientation="vertical">
      <ToolbarButton>Open</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton disabled onClick={save}>
        Save
      </ToolbarButton>
    </Toolbar>,
  )
  const open = screen.getByRole('button', { name: 'Open' })
  const disabled = screen.getByRole('button', { name: 'Save' })
  open.focus()
  fireEvent.keyDown(open, { key: 'ArrowDown' })
  await waitFor(() => expect(disabled).toHaveFocus())
  expect(disabled).toHaveAttribute('aria-disabled', 'true')
  fireEvent.click(disabled)
  expect(save).not.toHaveBeenCalled()
})
