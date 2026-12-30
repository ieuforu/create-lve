import { createSignal } from 'solid-js'
import { Alert, Avatar, Button, ButtonLink, CodeBlock } from 'emspace'

const snippet = '\tconst markup = "<em>' + 'text '.repeat(24) + '</em>"\n'
const image =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="16"/></svg>',
  )

export const fixtures = {
  buttons: function Buttons(props) {
    const [busy, setBusy] = createSignal(false)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          props.record('submit')
        }}
      >
        <Button disabled onClick={() => props.record('disabled')}>
          Locked
        </Button>
        <Button onClick={() => props.record('preview')}>Preview</Button>
        <Button
          loading={busy()}
          onClick={() => {
            props.record('save')
            setBusy(true)
          }}
        >
          Save changes
        </Button>
        <Button type="submit">Send</Button>
      </form>
    )
  },
  links: function Links(props) {
    return (
      <>
        <ButtonLink disabled href="#draft" onClick={() => props.record('draft')}>
          Draft
        </ButtonLink>
        <ButtonLink href="#report" onClick={() => props.record('open')}>
          Report
        </ButtonLink>
        <ButtonLink href="https://example.org/docs">Docs</ButtonLink>
      </>
    )
  },
  code: function Code() {
    return <CodeBlock language="javascript">{snippet}</CodeBlock>
  },
  notice: function NoticeDemo(props) {
    return (
      <Alert
        title="Save failed"
        tone="danger"
        actions={<Button onClick={() => props.record('retry')}>Retry</Button>}
      >
        Try again.
      </Alert>
    )
  },
  picture: function PictureDemo() {
    const [loaded, setLoaded] = createSignal(false)
    return (
      <>
        <span id="user">
          <Avatar name="Mei Chen" src={loaded() ? image : 'data:image/png,invalid'} />
        </span>
        <Button onClick={() => setLoaded(true)}>Load photo</Button>
      </>
    )
  },
}
