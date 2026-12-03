import {
  SegmentedControl as SdkSegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  type SegmentedControlOrientation,
} from '@ui-sdk/solid/segmented-control'
import type { JSX } from '@solidjs/web'
import { For } from 'solid-js'
import s from './SegmentedControl.module.css'

export type SegmentedOption = {
  value: string
  label: string
  disabled?: boolean
}

export function SegmentedControl(props: {
  options: readonly SegmentedOption[]
  value?: string
  defaultValue?: string
  orientation?: SegmentedControlOrientation
  disabled?: boolean
  name?: string
  'aria-label'?: string
  class?: JSX.ClassValue
  onValueChange?: (value: string) => void
}) {
  return (
    <SdkSegmentedControl
      value={props.value}
      defaultValue={props.defaultValue}
      orientation={props.orientation}
      disabled={props.disabled}
      name={props.name}
      aria-label={props['aria-label']}
      class={[s.root, props.class]}
      onValueChange={(value) => {
        if (value !== null) props.onValueChange?.(value)
      }}
    >
      <SegmentedControlIndicator class={s.indicator} />
      <For each={props.options}>
        {(option) => (
          <SegmentedControlItem value={option.value} disabled={option.disabled} class={s.item}>
            {option.label}
          </SegmentedControlItem>
        )}
      </For>
    </SdkSegmentedControl>
  )
}
