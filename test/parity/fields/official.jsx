import { useState } from 'react'
import { Input } from '@openai/apps-sdk-ui/components/Input'
import { Button } from '@openai/apps-sdk-ui/components/Button'
import { Textarea } from '@openai/apps-sdk-ui/components/Textarea'
import { TextLink } from '@openai/apps-sdk-ui/components/TextLink'
import { fieldExamples } from './shared'

// The SDK's EndAdornment story composes a button rather than exposing onClear.
function ClearField({ record }) {
  const [value, setValue] = useState('Search text')
  return (
    <Input
      aria-label="Query"
      value={value}
      onChange={(event) => setValue(event.currentTarget.value)}
      endAdornment={
        value ? (
          <Button
            aria-label="Clear"
            variant="soft"
            color="secondary"
            size="3xs"
            uniform
            onClick={() => {
              setValue('')
              record('clear')
            }}
          >
            ×
          </Button>
        ) : undefined
      }
    />
  )
}
export const fixtures = fieldExamples({ Input, Textarea, TextLink, ClearField })
