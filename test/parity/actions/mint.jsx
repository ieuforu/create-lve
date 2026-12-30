import { Alert } from '#/components/ui/alert'
import { Avatar } from '#/components/ui/avatar'
import { Button, ButtonLink } from '#/components/ui/button'
import { CodeBlock } from '#/components/ui/code-block'
import { actions } from './shared'

export const fixtures = actions({
  Button,
  ButtonLink,
  CodeBlock,
  Picture: Avatar,
  Notice: (props) => <Alert tone="danger" {...props} />,
})
