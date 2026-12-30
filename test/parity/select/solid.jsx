import { createSignal } from 'solid-js'
import { Combobox } from 'emspace'

// The native Select uses a system picker. Compare the custom, searchable picker here.
// Pass the disabled flag through unchanged so unsupported options remain observable.
const branches = [
  { value: 'main', label: 'Main' },
  { value: 'beta', label: 'Beta', disabled: true },
  { value: 'release', label: 'Release' },
  { value: 'staging', label: 'Staging' },
]
const many = [
  ...branches,
  ...Array.from({ length: 12 }, (_, i) => ({ value: 'feature-' + i, label: 'Feature ' + i })),
]

function Demo(props) {
  const [value, setValue] = createSignal('main')
  return (
    <form>
      <label for="branch">Branch</label>
      <Combobox
        label="Branch"
        id="branch"
        name="branch"
        placeholder="Choose branch"
        options={props.options ?? branches}
        value={value()}
        clearable
        onValueChange={(next) => {
          setValue(next)
          props.record(next)
        }}
      />
    </form>
  )
}

export const fixtures = {
  select: Demo,
  selectLong: (props) => <Demo record={props.record} options={many} />,
}
