import { useState } from 'react'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import { TextLink } from '#/components/ui/text-link'
import { fieldExamples } from './shared'

function ClearField({ record }) {
  const [value, setValue] = useState('Search text')
  return (
    <Input
      aria-label="Query"
      value={value}
      onValueChange={setValue}
      onClear={() => {
        setValue('')
        record('clear')
      }}
    />
  )
}
export const fixtures = fieldExamples({ Input, Textarea, TextLink, ClearField })
