import { AvatarGroup, Avatar } from '#/components/ui/avatar'
import { CircularProgress } from '#/components/ui/circular-progress'
import { LoadingDots } from '#/components/ui/loading-dots'
import { Icon } from '#/components/ui/icon'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { fixtures as choices } from '../choices/mint'
import { activity, sample } from './shared'
export const fixtures = {
  activity: activity({
    AvatarGroup,
    Avatar,
    Pending: LoadingDots,
    Progress: () => <CircularProgress label="Upload" value={68} />,
    Status: () => <Badge variant="success">Active</Badge>,
    Action: () => <Button variant="outline">Invite people</Button>,
  }),
  settings: sample({
    Icons: () =>
      ['search', 'calendar', 'copy', 'plus', 'check', 'chevronDown', 'arrowRight'].map((name) => (
        <Icon key={name} name={name} size={18} />
      )),
    Status: () => (
      <>
        <Badge variant="success">Active</Badge>
        <Badge variant="warning">Paused</Badge>
        <Badge variant="destructive">Failed</Badge>
        <Badge variant="brand">In review</Badge>
      </>
    ),
    Name: () => <Input aria-label="Project name" defaultValue="Paper Studio" variant="outline" />,
    Save: () => <Button>Save</Button>,
    Segments: choices.segments,
  }),
}
