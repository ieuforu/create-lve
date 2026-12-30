import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { cva, type VariantProps } from 'class-variance-authority'

import { mergeClassName } from './mergeClassName'

const radioGroupVariants = cva('flex', {
  variants: {
    orientation: {
      vertical: 'flex-col gap-2.5',
      horizontal: 'flex-row flex-wrap items-center gap-5',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
})

export interface RadioGroupProps<Value = unknown>
  extends RadioGroupPrimitive.Props<Value>, VariantProps<typeof radioGroupVariants> {}

export function RadioGroup<Value = unknown>({
  className,
  orientation = 'vertical',
  ...props
}: RadioGroupProps<Value>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={mergeClassName(className, radioGroupVariants({ orientation }))}
      {...props}
    />
  )
}

export type RadioGroupItemProps = RadioPrimitive.Root.Props

export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  const baseClass =
    'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-choice-edge bg-transparent transition-colors outline-none select-none not-data-disabled:data-unchecked:hover:border-foreground motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive data-checked:border-primary data-checked:bg-primary data-invalid:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled)'

  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={mergeClassName(className, baseClass)}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-1.5 rounded-full bg-primary-foreground"
      />
    </RadioPrimitive.Root>
  )
}
