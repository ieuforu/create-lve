import { Select } from '@openai/apps-sdk-ui/components/Select'
import { demos } from './shared'

export const fixtures = demos(function Field({ options, value, choose }) {
  return (
    <Select
      id="branch"
      name="branch"
      placeholder="Choose branch"
      options={options}
      value={value}
      clearable
      onChange={(option) => choose(option.value)}
    />
  )
})
