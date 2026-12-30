import { createSignal } from 'solid-js'
import { TagInput } from 'emspace'

function Tags({ record }) {
  const [tags, setTags] = createSignal(['Red', 'Blue'])
  return (
    <TagInput
      label="Colors"
      value={tags()}
      onValueChange={(next) => {
        setTags(next)
        record(next)
      }}
    />
  )
}

export const fixtures = { tags: Tags }
