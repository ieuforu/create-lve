import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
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

it('skips disabled items in mixed menus and keeps multi-choice menus open on request', async () => {
  const onChoice = vi.fn()
  render(
    <Menu>
      <MenuTrigger>Settings</MenuTrigger>
      <MenuContent>
        <MenuLinkItem href="https://example.org" rel="opener">
          Help
        </MenuLinkItem>
        <MenuItem disabled>Locked</MenuItem>
        <MenuCheckboxItem closeOnClick={false}>Preview</MenuCheckboxItem>
        <MenuRadioGroup defaultValue="light" onValueChange={onChoice}>
          <MenuRadioItem value="light">Light</MenuRadioItem>
          <MenuRadioItem value="dark">Dark</MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>,
  )
  const trigger = screen.getByRole('button', { name: 'Settings' })
  fireEvent.keyDown(trigger, { key: 'ArrowDown' })
  const help = await screen.findByRole('menuitem', { name: 'Help' })
  await waitFor(() => expect(help).toHaveFocus())
  expect(help).toHaveAttribute('target', '_blank')
  expect(help).toHaveAttribute('rel', 'noopener noreferrer')
  fireEvent.keyDown(help, { key: 'ArrowDown' })
  const preview = screen.getByRole('menuitemcheckbox', { name: 'Preview' })
  await waitFor(() => expect(preview).toHaveFocus())
  fireEvent.click(preview)
  expect(preview).toBeChecked()
  fireEvent.keyDown(preview, { key: 'ArrowUp' })
  await waitFor(() => expect(help).toHaveFocus())
  expect(screen.getByRole('menuitemradio', { name: 'Light' })).toBeChecked()
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Dark' }))
  expect(onChoice).toHaveBeenCalledWith('dark', expect.anything())
  await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
})
