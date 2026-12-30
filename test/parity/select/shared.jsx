import { useState } from 'react'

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

export function demos(Field) {
  function Demo({ record, options = branches }) {
    const [value, setValue] = useState('main')
    function choose(next) {
      setValue(next)
      record(next)
    }
    return (
      <form>
        <label htmlFor="branch">Branch</label>
        <Field options={options} value={value} choose={choose} />
      </form>
    )
  }
  return { select: Demo, selectLong: (props) => <Demo {...props} options={many} /> }
}
