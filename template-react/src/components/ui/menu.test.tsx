import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from './menu'
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from './popover'

it('closes a submenu, its menu and its popover one level at a time', async () => {
  render(
    <Popover>
      <PopoverTrigger>Details</PopoverTrigger>
      <PopoverContent initialFocus>
        <PopoverTitle>Actions</PopoverTitle>
        <Menu>
          <MenuTrigger>Manage</MenuTrigger>
          <MenuContent>
            <MenuSub>
              <MenuSubTrigger>Move to</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>Projects</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
      </PopoverContent>
    </Popover>,
  )
  const details = screen.getByRole('button', { name: 'Details' })
  fireEvent.click(details)
  const manage = await screen.findByRole('button', { name: 'Manage' })
  await waitFor(() => expect(manage).toHaveFocus())
  fireEvent.keyDown(manage, { key: 'ArrowDown' })
  const move = await screen.findByRole('menuitem', { name: 'Move to' })
  await waitFor(() => expect(move).toHaveFocus())
  fireEvent.keyDown(move, { key: 'ArrowRight' })
  const projects = await screen.findByRole('menuitem', { name: 'Projects' })
  await waitFor(() => expect(projects).toHaveFocus())
  for (const opener of [move, manage, details]) {
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await waitFor(() => expect(opener).toHaveFocus())
    expect(opener).not.toHaveAttribute('data-popup-pointer-return')
  }
})

it('preserves the change callback and restores keyboard focus styling after a pointer close', async () => {
  const change = vi.fn()
  render(
    <Popover onOpenChange={change}>
      <PopoverTrigger>Info</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Notes</PopoverTitle>
        <PopoverClose>Close</PopoverClose>
      </PopoverContent>
    </Popover>,
  )
  const info = screen.getByRole('button', { name: 'Info' })
  fireEvent.click(info)
  const close = await screen.findByRole('button', { name: 'Close' })
  await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus())
  fireEvent.click(close, { detail: 1 })
  await waitFor(() => expect(info).toHaveFocus())
  expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: 'close-press' }))
  expect(info).toHaveAttribute('data-popup-pointer-return')
  fireEvent.keyDown(info, { key: 'Tab' })
  expect(info).not.toHaveAttribute('data-popup-pointer-return')
})
