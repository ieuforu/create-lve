import { Menu } from '@openai/apps-sdk-ui/components/Menu'
import { Popover } from '@openai/apps-sdk-ui/components/Popover'
import { Tooltip } from '@openai/apps-sdk-ui/components/Tooltip'

function Actions({ record }) {
  return (
    <Menu>
      <Menu.Trigger>
        <button>Actions</button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item onSelect={() => record('Edit')}>Edit</Menu.Item>
        <Menu.Item disabled onSelect={() => record('Locked')}>
          Locked
        </Menu.Item>
        <Menu.Item onSelect={() => record('Archive')}>Archive</Menu.Item>
        <Menu.Sub>
          <Menu.SubTrigger>Move</Menu.SubTrigger>
          <Menu.SubContent>
            <Menu.Item onSelect={() => record('Inbox')}>Inbox</Menu.Item>
            <Menu.Item onSelect={() => record('Later')}>Later</Menu.Item>
          </Menu.SubContent>
        </Menu.Sub>
      </Menu.Content>
    </Menu>
  )
}

function Details({ record }) {
  return (
    <Popover>
      <Popover.Trigger>
        <button>Details</button>
      </Popover.Trigger>
      <Popover.Content>
        <button onClick={() => record('Save')}>Save</button>
        <Actions record={record} />
      </Popover.Content>
    </Popover>
  )
}

function Hints() {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <Tooltip content="Save document">
        <button>Save</button>
      </Tooltip>
      <Tooltip content="Edit document">
        <button>Edit</button>
      </Tooltip>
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
