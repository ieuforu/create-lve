import { useState } from 'react'
import { Button, IconButton } from '#/components/ui/button'
import { Density } from '#/components/ui/density'
import { typography } from '#/components/ui/typography'
import { cn } from '#/lib/utils'
import { Menu, MenuTrigger, MenuContent, MenuItem } from '#/components/ui/menu'
import { Checkbox } from '#/components/ui/checkbox'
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
import { toast } from '#/components/ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '#/components/ui/tooltip'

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
      </div>
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <div key={size} data-testid={size} className="flex items-center gap-1">
          <IconButton size={size} aria-label={'Add ' + size}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path stroke="currentColor" d="M8 2v12M2 8h12" />
            </svg>
          </IconButton>
          <Input
            aria-label={'Name ' + size}
            size={size}
            aria-invalid={size === 'sm'}
            placeholder="Name"
          />
          <Select defaultValue="A">
            <SelectTrigger size={size} aria-label={'Select ' + size}>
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
    </section>
  )
}
