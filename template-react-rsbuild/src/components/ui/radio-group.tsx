import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'

import { composeClassName } from '#/lib/utils'

import styles from './radio-group.module.css'

export type RadioGroupOrientation = 'vertical' | 'horizontal'

export interface RadioGroupProps<Value = unknown> extends RadioGroupPrimitive.Props<Value> {
  orientation?: RadioGroupOrientation
}

export function RadioGroup<Value = unknown>({
  className,
  orientation = 'vertical',
  ...props
}: RadioGroupProps<Value>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      data-orientation={orientation}
      className={composeClassName(styles.group, className)}
      {...props}
    />
  )
}

export type RadioGroupItemProps = RadioPrimitive.Root.Props

export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={composeClassName(styles.item, className)}
      {...props}
    >
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className={styles.indicator} />
    </RadioPrimitive.Root>
  )
}
