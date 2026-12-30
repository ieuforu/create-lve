import { useState } from 'react'

const snippet = '\tconst markup = "<em>' + 'text '.repeat(24) + '</em>"\n'
const image =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="16"/></svg>',
  )

export function actions({ Button, ButtonLink, CodeBlock, Picture, Notice }) {
  return {
    buttons: function Buttons({ record }) {
      const [busy, setBusy] = useState(false)
      return (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            record('submit')
          }}
        >
          <Button disabled onClick={() => record('disabled')}>
            Locked
          </Button>
          <Button onClick={() => record('preview')}>Preview</Button>
          <Button
            loading={busy}
            onClick={() => {
              record('save')
              setBusy(true)
            }}
          >
            Save changes
          </Button>
          <Button type="submit">Send</Button>
        </form>
      )
    },
    links: function Links({ record }) {
      return (
        <>
          <ButtonLink disabled href="#draft" onClick={() => record('draft')}>
            Draft
          </ButtonLink>
          <ButtonLink href="#report" onClick={() => record('open')}>
            Report
          </ButtonLink>
          <ButtonLink href="https://example.org/docs">Docs</ButtonLink>
        </>
      )
    },
    code: function Code() {
      return <CodeBlock language="javascript">{snippet}</CodeBlock>
    },
    notice: function NoticeDemo({ record }) {
      return (
        <Notice
          title="Save failed"
          actions={<Button onClick={() => record('retry')}>Retry</Button>}
        >
          Try again.
        </Notice>
      )
    },
    picture: function PictureDemo() {
      const [loaded, setLoaded] = useState(false)
      return (
        <>
          <span id="user">
            <Picture name="Mei Chen" src={loaded ? image : 'data:image/png,invalid'} />
          </span>
          <Button onClick={() => setLoaded(true)}>Load photo</Button>
        </>
      )
    },
  }
}
