import { useState } from 'react'
import { TagInput } from '#/components/ui/tag-input'

function Tags({ record }) {
  const [tags, setTags] = useState(['Red', 'Blue'])
  return (
    <TagInput
      label="Colors"
      value={tags}
      onValueChange={(next) => {
        setTags(next)
        record(next)
      }}
    />
  )
}
export const fixtures = { tags: Tags }
