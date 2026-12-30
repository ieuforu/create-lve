import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'
import { mergeClassName } from './mergeClassName'

const radioGroupVariants = cva('flex', {
  variants: {
    orientation: {
      vertical: 'flex-col gap-2.5',
      horizontal: 'flex-row flex-wrap items-center gap-5',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
})

export interface RadioGroupProps<Value = unknown>
  extends RadioGroupPrimitive.Props<Value>, VariantProps<typeof radioGroupVariants> {}

export function RadioGroup<Value = unknown>({
  className,
  orientation = 'horizontal',
  ...props
}: RadioGroupProps<Value>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      aria-orientation={orientation ?? undefined}
      className={mergeClassName(className, radioGroupVariants({ orientation }))}
      {...props}
    />
  )
}

export interface RadioGroupItemProps extends RadioPrimitive.Root.Props {
  /** Extend the clickable label across the available row. */
  block?: boolean
}

export function RadioGroupItem({ className, children, block, ...props }: RadioGroupItemProps) {
  const baseClass =
    'relative inline-flex size-4 after:absolute after:-inset-1.25 after:rounded-full shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-choice-edge bg-transparent transition-colors select-none not-data-disabled:not-data-readonly:data-unchecked:hover:border-(--mint-alpha-25) motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive data-checked:border-primary data-checked:bg-primary not-data-disabled:not-data-readonly:data-checked:hover:bg-primary-hover data-invalid:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled) data-readonly:cursor-default forced-colors:forced-color-adjust-none forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] forced-colors:focus-visible:outline-[Highlight]'

  const control = (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={mergeClassName(className, baseClass)}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        keepMounted
        aria-hidden="true"
        className="size-1.5 rounded-full bg-primary-foreground data-unchecked:scale-50 data-unchecked:opacity-0 motion-safe:transition-[scale,opacity] motion-safe:duration-(--duration-indicator) motion-safe:ease-(--ease-emphasized) forced-colors:bg-[HighlightText]"
      />
    </RadioPrimitive.Root>
  )
  if (children == null) return control
  return (
    <label
      className={cn(
        'inline-flex min-w-0 cursor-pointer items-start gap-1.5 text-sm/5 has-data-disabled:cursor-not-allowed has-data-disabled:[&>span:last-child]:opacity-(--opacity-disabled) select-none',
        block ? 'w-full' : 'self-start',
      )}
    >
      <span className="inline-flex h-5 items-center">{control}</span>
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </label>
  )
}
