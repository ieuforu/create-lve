import {
  Menu,
  MenuContent,
  MenuTrigger,
  MenuItem,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
} from '#/components/ui/menu'
import { Popover, PopoverContent, PopoverTrigger } from '#/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '#/components/ui/tooltip'

function Actions({ record }) {
  return (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem onClick={() => record('Edit')}>Edit</MenuItem>
        <MenuItem disabled onClick={() => record('Locked')}>
          Locked
        </MenuItem>
        <MenuItem onClick={() => record('Archive')}>Archive</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Move</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem onClick={() => record('Inbox')}>Inbox</MenuItem>
            <MenuItem onClick={() => record('Later')}>Later</MenuItem>
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  )
}

function Details({ record }) {
  return (
    <Popover>
      <PopoverTrigger>Details</PopoverTrigger>
      <PopoverContent>
        <button onClick={() => record('Save')}>Save</button>
        <Actions record={record} />
      </PopoverContent>
    </Popover>
  )
}

function Hints() {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>Save document</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>Edit</TooltipTrigger>
          <TooltipContent>Edit document</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}

function ActionRow({ record }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <Actions record={record} />
      <button onClick={() => record('Outside')}>Outside</button>
    </div>
  )
}

export const fixtures = { actions: ActionRow, details: Details, hints: Hints }
