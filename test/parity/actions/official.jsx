import { Alert } from '@openai/apps-sdk-ui/components/Alert'
import { Avatar } from '@openai/apps-sdk-ui/components/Avatar'
import { Button, ButtonLink } from '@openai/apps-sdk-ui/components/Button'
import { CodeBlock } from '@openai/apps-sdk-ui/components/CodeBlock'
import { actions } from './shared'

export const fixtures = actions({
  Button,
  ButtonLink,
  CodeBlock,
  Picture: ({ src, ...props }) => <Avatar {...props} imageUrl={src} />,
  Notice: ({ children, ...props }) => <Alert color="danger" description={children} {...props} />,
})
