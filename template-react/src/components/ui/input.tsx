import { Input as InputPrimitive } from '@base-ui/react/input'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { controlSizes, fieldVariants } from './controlSizes'
import { mergeClassName } from './mergeClassName'

const baseInputVariants = cva(
  'flex w-full min-w-0 border tracking-normal text-foreground transition-[border-color,box-shadow,background-color] outline-none pointer-coarse:py-0 pointer-coarse:text-base/6 motion-reduce:transition-none placeholder:text-muted-foreground focus:border-input-focus disabled:cursor-not-allowed disabled:border-input disabled:bg-muted/70 disabled:text-muted-foreground data-disabled:cursor-not-allowed data-disabled:border-input data-disabled:bg-muted/70 data-disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:focus:border-destructive aria-invalid:focus-visible:ring-2 aria-invalid:focus-visible:ring-destructive/18 data-invalid:border-destructive data-invalid:focus:border-destructive data-invalid:focus-visible:ring-2 data-invalid:focus-visible:ring-destructive/18 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1',
  {
    variants: {
      // Include the 1px border in the text inset.
      size: {
        sm: [controlSizes.sm, 'rounded-md px-[calc(2.5*var(--spacing)-1px)]'],
        default: [controlSizes.default, 'rounded-md px-[calc(3*var(--spacing)-1px)]'],
        lg: [controlSizes.lg, 'rounded-lg px-[calc(4*var(--spacing)-1px)]'],
      },
      variant: fieldVariants,
      font: {
        sans: 'font-sans',
        mono: 'font-mono text-xs',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'outline',
      font: 'sans',
    },
  },
)

export type InputVariantProps = VariantProps<typeof baseInputVariants>

export function inputVariants({
  size,
  variant,
  font,
  className,
}: InputVariantProps & { className?: string } = {}) {
  return cn(baseInputVariants({ size, font, variant }), className)
}

export interface InputProps extends Omit<InputPrimitive.Props, 'size'>, InputVariantProps {}

export function Input({
  className,
  size = 'default',
  variant,
  font = 'sans',
  ...props
}: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={mergeClassName(className, baseInputVariants({ size, font, variant }))}
      {...props}
    />
  )
}
