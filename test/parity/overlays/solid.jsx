import { Menu, Popover, Tooltip, TooltipGroup } from 'emspace'

function Actions(props) {
  const action = (label, disabled = false) => ({
    label,
    disabled,
    onSelect: () => props.record(label),
  })
  return (
    <Menu
      label="Actions"
      items={[
        action('Edit'),
        action('Locked', true),
        action('Archive'),
        { label: 'Move', items: [action('Inbox'), action('Later')] },
      ]}
    />
  )
}

function Details(props) {
  return (
    <Popover label="Details">
      <button onClick={() => props.record('Save')}>Save</button>
      <Actions record={props.record} />
    </Popover>
  )
}

function Hints() {
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      <TooltipGroup>
        <Tooltip text="Save document">
          {(id) => <button aria-describedby={id}>Save</button>}
        </Tooltip>
        <Tooltip text="Edit document">
          {(id) => <button aria-describedby={id}>Edit</button>}
        </Tooltip>
      </TooltipGroup>
    </div>
  )
}

function ActionRow(props) {
  return (
    <div style={{ display: 'flex', 'justify-content': 'space-between' }}>
      <Actions record={props.record} />
      <button onClick={() => props.record('Outside')}>Outside</button>
    </div>
  )
}

export const fixtures = { actions: ActionRow, details: Details, hints: Hints }
