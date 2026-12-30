import { EditorChecks } from './EditorChecks'
import { useState } from 'react'
import { Alert } from '#/components/ui/alert'
import { Avatar } from '#/components/ui/avatar'
import { Badge } from '#/components/ui/badge'
import { Button, ButtonLink, IconButton } from '#/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardAction } from '#/components/ui/card'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
} from '#/components/ui/dialog'
import { Density } from '#/components/ui/density'
import { typography } from '#/components/ui/typography'
import { cn } from '#/lib/utils'
import { Menu, MenuTrigger, MenuContent, MenuItem } from '#/components/ui/menu'
import { CodeBlock } from '#/components/ui/code-block'
import { DatePicker } from '#/components/ui/date-picker'
import { Checkbox } from '#/components/ui/checkbox'
import { Icon } from '#/components/ui/icon'
import { Input } from '#/components/ui/input'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '#/components/ui/select'
import { Switch } from '#/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { ThemeScope } from '#/components/ui/theme-scope'
import { useDocumentTheme } from '#/lib/useDocumentTheme'
import { toast } from '#/components/ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '#/components/ui/tooltip'

function Segments({ name, size }: { name: string; size?: 'sm' }) {
  return (
    <Tabs defaultValue="day">
      <TabsList aria-label={name} size={size}>
        <TabsTrigger value="day">Day</TabsTrigger>
        <TabsTrigger value="week">Week</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

function SelectedActions() {
  return (
    <div data-testid="selected-actions" className="flex flex-wrap gap-2">
      <Button variant="outline" aria-pressed="true">
        Pinned
      </Button>
      <Button variant="outline" aria-pressed="true" disabled>
        Locked
      </Button>
    </div>
  )
}

function ResponsiveChecks() {
  return (
    <div data-testid="narrow-panel" className="grid w-60 max-w-full gap-2">
      <Tabs defaultValue="settings">
        <TabsList aria-label="Workspace sections">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="access">Access</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
      </Tabs>
      <Card>
        <CardHeader>
          <CardTitle>ContinuousIntegrationPreferences</CardTitle>
          <CardDescription>builds@example.local</CardDescription>
          <CardAction>
            <Dialog>
              <DialogTrigger render={<Button />}>Inspect</DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Repository details</DialogTitle>
                  <DialogDescription>continuous-integration@build.example.local</DialogDescription>
                </DialogHeader>
                <DialogBody>{'ContinuousIntegrationPreferences'.repeat(8)}</DialogBody>
                <DialogFooter>
                  <DialogClose render={<Button />}>Done</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  )
}

function NoticeChecks() {
  const [loaded, setLoaded] = useState(false)
  return (
    <div data-testid="notice" className="grid min-w-0 gap-3">
      <Alert
        tone={loaded ? 'success' : 'warning'}
        title={loaded ? 'Image restored' : 'Image unavailable'}
        actions={
          <Button variant="outline" size="sm" onClick={() => setLoaded(!loaded)}>
            {loaded ? 'Remove image' : 'Load image'}
          </Button>
        }
      >
        {loaded ? 'Your profile shows the new image.' : 'Your initials are visible instead.'}
      </Alert>
      <div className="flex flex-wrap gap-2">
        <Avatar
          name="Mei Chen"
          initialsCount={2}
          src={loaded ? '/favicon.svg' : 'data:image/png,invalid'}
          size={40}
        />
        <Avatar name="1,200 more members" overflowCount={1200} size={40} />
      </div>
    </div>
  )
}

function DetailChecks() {
  const [due, setDue] = useState('2024-01-31')
  const [mixed, setMixed] = useState(true)
  return (
    <form className="grid min-w-0 grid-cols-1 gap-3" data-testid="details">
      <label className="flex items-center gap-2">
        <Checkbox name="files" indeterminate={mixed} onCheckedChange={() => setMixed(false)} />
        All files
      </label>
      <CodeBlock language="tsx" title="card.tsx">
        {'const title = "<script>demo</script>"\n'}
      </CodeBlock>
      <DatePicker
        name="due"
        value={due}
        onValueChange={setDue}
        label="Due date"
        min="2024-01-01"
        max="2024-03-31"
      />
    </form>
  )
}

export function MintChecks() {
  const [attempts, setAttempts] = useState(0)
  return (
    <section className="grid max-w-lg gap-3 p-4">
      <div className="flex flex-wrap gap-2">
        <Button loading={attempts > 0} onClick={() => setAttempts((n) => n + 1)}>
          Save changes
        </Button>
        <output aria-label="Attempts">{attempts}</output>
        <Button disabled>Unavailable</Button>
        <Button variant="outline" data-testid="add-files">
          <Icon name="plus" />
          Add {2} files
        </Button>
      </div>
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <div key={size} data-testid={size} className="flex items-center gap-1">
          <IconButton size={size} aria-label={'Add ' + size}>
            <Icon name="plus" />
          </IconButton>
          <Input
            aria-label={'Name ' + size}
            size={size}
            aria-invalid={size === 'sm'}
            variant={size === 'lg' ? 'soft' : 'outline'}
            placeholder="Name"
          />
          <Select defaultValue="A">
            <SelectTrigger
              size={size}
              variant={size === 'lg' ? 'soft' : 'outline'}
              aria-label={'Select ' + size}
              aria-invalid={size === 'sm'}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">A</SelectItem>
              <SelectItem value="B">B</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ))}
      <label>
        <Checkbox /> Alerts
      </label>
      <label>
        <Switch /> Sync
      </label>
      <RadioGroup aria-label="Color" defaultValue="red" orientation="horizontal">
        <label>
          <RadioGroupItem value="red" /> Red
        </label>
        <label>
          <RadioGroupItem value="blue" /> Blue
        </label>
      </RadioGroup>
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger aria-describedby="keyboard-help" render={<Button />}>
            Help
          </TooltipTrigger>
          <TooltipContent id="keyboard-help">Keyboard help</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Button onClick={() => toast.success('Saved')}>Notify</Button>
      <Button>VeryLongUnbrokenLabelForTestingResponsiveControlSizingAtNarrowWidths</Button>
      <output aria-label="Document theme">{useDocumentTheme()}</output>
      <ThemeScope value="dark">
        <span className="hidden dark:inline">Dark section</span>
        <SelectedActions />
        <ThemeScope value="light">
          <span className="dark:hidden">Light section</span>
          <SelectedActions />
          <span className="hidden dark:inline">Wrong section</span>
          <Menu>
            <MenuTrigger render={<Button />}>Scoped menu</MenuTrigger>
            <MenuContent>
              <MenuItem>Scoped item</MenuItem>
            </MenuContent>
          </Menu>
        </ThemeScope>
      </ThemeScope>
      <div data-testid="type-scale" lang="zh-CN" className="grid max-w-60">
        {Object.entries(typography).map(([role, style]) => (
          <p key={role} data-type={role} className={cn(style, 'text-muted-foreground')}>
            本周完成 12 次 Build，等待发布。
          </p>
        ))}
      </div>
      <ResponsiveChecks />
      <Segments name="Period" />
      <Segments name="Small period" size="sm" />
      <Density value="compact" className="grid gap-2" data-testid="compact">
        <p className={cn(typography.body, 'text-muted-foreground')}>Compact region</p>
        <div className="flex flex-wrap items-center gap-1">
          {(['sm', 'default', 'lg'] as const).map((size) => (
            <Button key={size} size={size}>
              Compact {size}
            </Button>
          ))}
        </div>
        <Input aria-label="Compact input" />
        <Segments name="Compact period" />
        <Menu>
          <MenuTrigger render={<Button />}>Compact menu</MenuTrigger>
          <MenuContent>
            <MenuItem>Compact item</MenuItem>
          </MenuContent>
        </Menu>
        <Density value="default">
          <Button>Reset size</Button>
        </Density>
      </Density>
      <NoticeChecks />
      <DetailChecks />
      <EditorChecks />
      <div data-testid="actions" className="grid min-w-0 justify-items-start gap-2 px-5">
        <Badge variant="warning" size="lg" pill align="text">
          <Icon name="warning" /> In review
        </Badge>
        <Button variant="ghost" opticallyAlign="start">
          Review
        </Button>
        <ButtonLink
          variant="ghost"
          opticallyAlign="end"
          className="justify-self-end"
          href="/"
          external
        >
          View home <Icon name="externalLink" />
        </ButtonLink>
        <ButtonLink href="/" disabled block>
          Unavailable link
        </ButtonLink>
      </div>
    </section>
  )
}
