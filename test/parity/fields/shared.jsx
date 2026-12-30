import { useState } from 'react'

export function fieldExamples({ Input, Textarea, TextLink, ClearField }) {
  function Editor({ record }) {
    const [value, setValue] = useState('North coast')
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          record(new FormData(event.currentTarget).get('title'))
        }}
      >
        <Input
          name="title"
          aria-label="Title"
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
          onBlur={() => record('blur')}
          startAdornment={<span>From</span>}
          endAdornment={<span>To</span>}
        />
      </form>
    )
  }
  function PermissionFields({ record }) {
    return (
      <form>
        <Input name="skipped" disabled defaultValue="skipped" />
        <Input name="saved" readOnly defaultValue="saved" onChange={() => record('changed')} />
      </form>
    )
  }
  function Notes() {
    const [value, setValue] = useState('')
    return (
      <>
        <Textarea
          aria-label="Notes"
          autoResize
          rows={2}
          maxRows={4}
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
        />
        <button type="button" onClick={() => setValue('')}>
          Reset notes
        </button>
      </>
    )
  }
  return {
    editor: Editor,
    email: ({ record }) => (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          record(new FormData(event.currentTarget).get('email'))
        }}
      >
        <Input aria-label="Email" name="email" type="email" required />
        <button type="submit">Save</button>
      </form>
    ),
    clearField: ClearField,
    permissionFields: PermissionFields,
    rename: () => <Input defaultValue="Chapter one" autoSelect />,
    notes: Notes,
    editNotes: () => <Textarea defaultValue={'Draft\nnotes'} autoSelect />,
    prose: () => <TextLink href="#details">Read more</TextLink>,
    reference: () => <TextLink href="https://example.invalid/reference">Reference</TextLink>,
  }
}
