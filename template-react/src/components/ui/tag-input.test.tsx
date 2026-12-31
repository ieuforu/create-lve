import { fireEvent, render, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { Dialog, DialogContent, DialogTitle } from './dialog'
import { TagInput } from './tag-input'

function setup(disabled = false) {
  const change = vi.fn()
  function Form() {
    const [tags, setTags] = useState(['Red'])
    return (
      <form>
        <TagInput
          label="Colors"
          name="colors"
          disabled={disabled}
          maxTags={3}
          value={tags}
          onValueChange={(values) => {
            change(values)
            setTags(values)
          }}
        />
      </form>
    )
  }
  const { getByRole } = render(<Form />)
  const input = getByRole('textbox', { name: 'Colors' }) as HTMLInputElement
  const values = () => new FormData(input.closest('form')!).getAll('colors')
  const key = (key: string) => {
    fireEvent.keyDown(document.activeElement!, { key })
  }
  input.focus()
  return { input, change, values, key, getByRole }
}

test('pastes at the selection, deduplicates, and leaves excess tags editable', () => {
  const { input, change, values, getByRole, key } = setup()
  fireEvent.input(input, { target: { value: 'GrXXX' } })
  input.setSelectionRange(2, 5)
  fireEvent.paste(input, { clipboardData: { getData: () => 'een，Red; 白色\nGreen,Blue' } })
  expect(change).toHaveBeenCalledTimes(1)
  expect(values()).toEqual(['Red', 'Green', '白色'])
  expect(input).toHaveValue('Blue')
  fireEvent.click(getByRole('button', { name: 'Remove Red' }))
  key('Enter')
  expect(values()).toEqual(['Green', '白色', 'Blue'])
  expect(input).toHaveValue('')
})

test('does not intercept IME confirmation and commits trimmed text on a delimiter or blur', () => {
  const { input, change, values, key } = setup()
  fireEvent.compositionStart(input)
  fireEvent.input(input, { target: { value: ' 蓝色 ' } })
  key('Enter')
  fireEvent.compositionEnd(input)
  fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
  expect(change).not.toHaveBeenCalled()
  key(',')
  expect(values()).toEqual(['Red', '蓝色'])
  fireEvent.input(input, { target: { value: 'Light green' } })
  fireEvent.blur(input)
  expect(values()).toEqual(['Red', '蓝色', 'Light green'])
})

test('backspace focuses a removable tag first, arrows navigate, escape returns to editing', () => {
  const { input, values, key, getByRole } = setup()
  fireEvent.input(input, { target: { value: 'Blue' } })
  key('Enter')
  key('Backspace')
  expect(getByRole('button', { name: 'Remove Blue' })).toHaveFocus()
  key('ArrowLeft')
  expect(getByRole('button', { name: 'Remove Red' })).toHaveFocus()
  key('Escape')
  expect(input).toHaveFocus()
  key('Backspace')
  key('Backspace')
  expect(values()).toEqual(['Red'])
  expect(input).toHaveFocus()
})

test('Escape returns from a tag to the editor before dismissing its dialog', async () => {
  const onOpenChange = vi.fn()
  const { getByRole, queryByRole } = render(
    <Dialog defaultOpen onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Preferences</DialogTitle>
        <TagInput label="Colors" value={['Red']} onValueChange={vi.fn()} />
      </DialogContent>
    </Dialog>,
  )
  const input = getByRole('textbox', { name: 'Colors' })
  await waitFor(() => expect(input).toHaveFocus())
  fireEvent.keyDown(input, { key: 'Backspace' })
  const remove = getByRole('button', { name: 'Remove Red' })
  expect(remove).toHaveFocus()
  fireEvent.keyDown(remove, { key: 'Escape' })
  expect(onOpenChange).not.toHaveBeenCalled()
  expect(input).toHaveFocus()
  fireEvent.keyDown(input, { key: 'Escape' })
  await waitFor(() => expect(queryByRole('dialog')).not.toBeInTheDocument())
})

test('disabled tags are not editable or submitted', () => {
  const { input, values, change, getByRole } = setup(true)
  expect(input).toBeDisabled()
  expect(getByRole('button', { name: 'Remove Red' })).toBeDisabled()
  fireEvent.paste(input, { clipboardData: { getData: () => 'A,B' } })
  expect(change).not.toHaveBeenCalled()
  expect(values()).toEqual([])
})

test('Space and Tab commit typed tags, and Tab still exits an empty or full editor', () => {
  const { input, values } = setup()
  fireEvent.input(input, { target: { value: 'Blue' } })
  expect(fireEvent.keyDown(input, { key: ' ' })).toBe(false)
  expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(true)
  fireEvent.input(input, { target: { value: 'Green' } })
  expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(false)
  fireEvent.input(input, { target: { value: 'Yellow' } })
  expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(true)
  expect(input).toHaveValue('Yellow')
  expect(values()).toEqual(['Red', 'Blue', 'Green'])
})

test('multiword mode allows spaces and preserves pasted phrases', () => {
  const change = vi.fn()
  const view = render(<TagInput label="Colors" allowSpaces value={[]} onValueChange={change} />)
  const input = view.getByRole('textbox')
  fireEvent.input(input, { target: { value: 'Dark' } })
  expect(fireEvent.keyDown(input, { key: ' ' })).toBe(true)
  expect(change).not.toHaveBeenCalled()
  fireEvent.paste(input, { clipboardData: { getData: () => ' blue,Light green' } })
  expect(change).toHaveBeenCalledExactlyOnceWith(['Dark blue', 'Light green'])
})

test('chip clicks and vertical arrows move focus, leaving the group commits the pending draft', () => {
  const { input, key, getByRole, values } = setup()
  fireEvent.input(input, { target: { value: 'Blue' } })
  key('Enter')
  fireEvent.input(input, { target: { value: 'Green' } })
  fireEvent.mouseDown(input.closest('[data-tag-input]')!.querySelector('[title="Blue"]')!)
  expect(getByRole('button', { name: 'Remove Blue' })).toHaveFocus()
  key('ArrowUp')
  expect(getByRole('button', { name: 'Remove Red' })).toHaveFocus()
  key('ArrowDown')
  expect(getByRole('button', { name: 'Remove Blue' })).toHaveFocus()
  expect(values()).toEqual(['Red', 'Blue'])
  fireEvent.blur(document.activeElement!)
  expect(values()).toEqual(['Red', 'Blue', 'Green'])
})

test('flags invalid tags without dropping them and announces the reason on removal controls', () => {
  const tags = ['owner@example.org', 'missing-domain']
  const props = {
    label: 'People',
    name: 'users',
    value: tags,
    onValueChange: vi.fn(),
    invalidLabel: (tag: string) => 'Check address ' + tag,
  }
  const { getByRole, rerender } = render(
    <form>
      <TagInput {...props} validator={(tag) => tag.includes('@')} />
    </form>,
  )
  const editor = getByRole('textbox')
  const valid = getByRole('button', { name: 'Remove owner@example.org' })
  const invalid = getByRole('button', { name: 'Remove missing-domain' })
  expect(editor).toHaveAttribute('aria-invalid', 'true')
  expect(valid).not.toHaveAttribute('aria-describedby')
  expect(invalid).toHaveAccessibleDescription('Check address missing-domain')
  expect(invalid.closest('[data-tag]')).toHaveAttribute('data-invalid')
  expect(new FormData(editor.closest('form')!).getAll('users')).toEqual(tags)
  rerender(
    <form>
      <TagInput {...props} validator={() => true} />
    </form>,
  )
  expect(editor).not.toHaveAttribute('aria-invalid')
  expect(invalid).not.toHaveAttribute('aria-describedby')
  expect(props.onValueChange).not.toHaveBeenCalled()
})

test('Home and End move between tags without hijacking native editing keys', () => {
  const { input, key, getByRole } = setup()
  fireEvent.input(input, { target: { value: 'Green,Blue' } })
  key('Enter')
  expect(fireEvent.keyDown(input, { key: 'Home' })).toBe(true)
  key('Backspace')
  key('Home')
  expect(getByRole('button', { name: 'Remove Red' })).toHaveFocus()
  key('End')
  expect(getByRole('button', { name: 'Remove Blue' })).toHaveFocus()
  key('Escape')
  expect(input).toHaveFocus()
})
