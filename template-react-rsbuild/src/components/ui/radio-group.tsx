import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

const radioGroupVariants = cva('flex', {
  variants: {
    orientation: {
      vertical: 'flex-col gap-2.5',
      horizontal: 'flex-row flex-wrap items-center gap-4',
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
      className={
        typeof className === 'function'
          ? (state) => cn(radioGroupVariants({ orientation }), className(state))
          : cn(radioGroupVariants({ orientation }), className)
      }
      {...props}
    />
  )
}

export type RadioGroupItemProps = RadioPrimitive.Root.Props

export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  const baseClass =
    'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-card shadow-input transition-[border-color,box-shadow] outline-none select-none hover:border-muted-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-brand data-disabled:cursor-not-allowed data-disabled:opacity-45'

  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-2 rounded-full bg-brand"
      />
    </RadioPrimitive.Root>
  )
}
