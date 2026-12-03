import {
  Combobox as SdkCombobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from '@ui-sdk/solid/combobox'
import { createSignal, For, Show } from 'solid-js'
import Icon from '../icon/Icon'
import s from './Combobox.module.css'

export type ComboboxOption = {
  value: string
  label: string
  keywords?: readonly string[]
  disabled?: boolean
}

export function Combobox(props: {
  label: string
  description?: string
  options: readonly ComboboxOption[]
  value?: string | null
  defaultValue?: string | null
  placeholder?: string
  emptyText?: string
  name?: string
  disabled?: boolean
  onValueChange?: (value: string | null) => void
}) {
  const [anchorEl, setAnchorEl] = createSignal<HTMLDivElement | null>(null)
  const labelFor = (value: string) =>
    props.options.find((option) => option.value === value)?.label ?? value

  return (
    <SdkCombobox<string>
      value={props.value}
      defaultValue={props.defaultValue}
      name={props.name}
      disabled={props.disabled}
      itemToLabel={labelFor}
      onValueChange={(value) => props.onValueChange?.(value)}
    >
      <div class={s.root}>
        <ComboboxLabel class={s.label}>{props.label}</ComboboxLabel>
        <div ref={setAnchorEl} class={s.inputWrap}>
          <ComboboxInput class={s.input} placeholder={props.placeholder ?? '输入关键词筛选…'} />
          <ComboboxClear aria-label={`清空${props.label}`} class={s.actionBtn}>
            <Icon name="x" />
          </ComboboxClear>
          <ComboboxTrigger aria-label={`展开${props.label}列表`} class={s.actionBtn}>
            <Icon name="chevronDown" />
          </ComboboxTrigger>
        </div>
        <Show when={props.description}>
          <p class={s.description}>{props.description}</p>
        </Show>
      </div>
      <ComboboxContent anchor={anchorEl()} sideOffset={4} collisionPadding={8} class={s.popup}>
        <ComboboxEmpty class={s.empty}>{props.emptyText ?? '没有匹配的选项'}</ComboboxEmpty>
        <ComboboxList class={s.list}>
          <For each={props.options}>
            {(option) => (
              <ComboboxItem
                value={option.value}
                label={option.label}
                keywords={option.keywords ? [...option.keywords] : undefined}
                disabled={option.disabled}
                class={s.item}
              >
                <ComboboxItemText class={s.itemText} />
                <ComboboxItemIndicator class={s.indicator}>
                  <Icon name="check" />
                </ComboboxItemIndicator>
              </ComboboxItem>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </SdkCombobox>
  )
}
