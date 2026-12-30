import { AvatarGroup, Avatar } from '@openai/apps-sdk-ui/components/Avatar'
import { CircularProgress, LoadingDots } from '@openai/apps-sdk-ui/components/Indicator'
import {
  Search,
  Calendar,
  Copy,
  Plus,
  Check,
  ChevronDown,
  ArrowRight,
} from '@openai/apps-sdk-ui/components/Icon'
import { Badge } from '@openai/apps-sdk-ui/components/Badge'
import { Button } from '@openai/apps-sdk-ui/components/Button'
import { Input } from '@openai/apps-sdk-ui/components/Input'
import { fixtures as choices } from '../choices/official'
import { activity, sample } from './shared'
export const fixtures = {
  activity: activity({
    AvatarGroup,
    Avatar,
    Pending: LoadingDots,
    Progress: () => <CircularProgress progress={68} />,
    Status: () => <Badge color="success">Active</Badge>,
    Action: () => <Button variant="outline">Invite people</Button>,
  }),
  settings: sample({
    Icons: () =>
      [Search, Calendar, Copy, Plus, Check, ChevronDown, ArrowRight].map((Symbol, i) => (
        <Symbol key={i} width={18} height={18} />
      )),
    Status: () => (
      <>
        <Badge color="success">Active</Badge>
        <Badge color="warning">Paused</Badge>
        <Badge color="danger">Failed</Badge>
        <Badge color="info">In review</Badge>
      </>
    ),
    Name: () => <Input aria-label="Project name" defaultValue="Paper Studio" variant="outline" />,
    Save: () => <Button>Save</Button>,
    Segments: choices.segments,
  }),
}
