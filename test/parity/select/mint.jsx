import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { demos } from './shared'

export const fixtures = demos(function Field({ options, value, choose }) {
  return (
    <Select
      name="branch"
      items={options}
      value={value || null}
      onValueChange={(next) => choose(next ?? '')}
    >
      <SelectTrigger id="branch" onClear={() => choose('')}>
        <SelectValue placeholder="Choose branch" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
})
