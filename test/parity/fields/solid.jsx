import { createSignal } from 'solid-js'
import { Input, Textarea, TextLink } from 'emspace'

function Editor({ record }) {
  const [value, setValue] = createSignal('North coast')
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
        value={value()}
        onInput={(event) => setValue(event.currentTarget.value)}
        onBlur={() => record('blur')}
        startAdornment={<span>From</span>}
        endAdornment={<span>To</span>}
      />
    </form>
  )
}

function ClearField({ record }) {
  const [value, setValue] = createSignal('Search text')
  return (
    <Input
      aria-label="Query"
      value={value()}
      onInput={(event) => setValue(event.currentTarget.value)}
      onClear={() => {
        setValue('')
        record('clear')
      }}
    />
  )
}

function Notes() {
  const [value, setValue] = createSignal('')
  return (
    <>
      <Textarea
        aria-label="Notes"
        autoResize
        rows={2}
        maxRows={4}
        value={value()}
        onInput={(event) => setValue(event.currentTarget.value)}
      />
      <button type="button" onClick={() => setValue('')}>
        Reset notes
      </button>
    </>
  )
}

export const fixtures = {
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
  permissionFields: ({ record }) => (
    <form>
      <Input name="skipped" disabled value="skipped" />
      <Input name="saved" readonly value="saved" onInput={() => record('changed')} />
    </form>
  ),
  // Emspace has no autoSelect prop. Do not supply the missing behavior in a ref.
  rename: () => <Input value="Chapter one" />,
  notes: Notes,
  editNotes: () => <Textarea value={'Draft\nnotes'} />,
  prose: () => <TextLink href="#details">Read more</TextLink>,
  reference: () => <TextLink href="https://example.invalid/reference">Reference</TextLink>,
}
