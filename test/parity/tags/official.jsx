import { useState } from 'react'
import { TagInput } from '@openai/apps-sdk-ui/components/TagInput'

function Tags({ record }) {
  const [tags, setTags] = useState([
    { value: 'Red', valid: true },
    { value: 'Blue', valid: true },
  ])
  return (
    <TagInput
      value={tags}
      onChange={(next) => {
        setTags(next)
        record(next.map((tag) => tag.value))
      }}
    />
  )
}
export const fixtures = { tags: Tags }
