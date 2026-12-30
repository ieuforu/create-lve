import { Badge, Icon, Button, Input } from 'emspace'
import { fixtures as choices } from '../choices/solid'
import { sample } from './shared'
export const fixtures = {
  settings: sample({
    Icons: () =>
      ['search', 'calendar', 'copy', 'plus', 'check', 'chevronDown', 'arrowRight'].map((name) => (
        <Icon name={name} size={18} />
      )),
    Status: () => (
      <>
        <Badge tone="success">Active</Badge>
        <Badge tone="warning">Paused</Badge>
        <Badge tone="danger">Failed</Badge>
        <Badge tone="info">In review</Badge>
      </>
    ),
    Name: () => <Input aria-label="Project name" value="Paper Studio" />,
    Save: () => <Button>Save</Button>,
    Segments: choices.segments,
  }),
}
