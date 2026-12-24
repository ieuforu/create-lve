import { Input as InputPrimitive } from '@base-ui/react/input'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { controlSizes } from './controlSizes'
import { mergeClassName } from './mergeClassName'

const baseInputVariants = cva(
  'flex w-full min-w-0 rounded-lg border border-input bg-card text-foreground shadow-input transition-[border-color,box-shadow,background-color] outline-none pointer-coarse:text-base motion-reduce:transition-none placeholder:text-muted-foreground not-disabled:not-data-disabled:not-aria-invalid:not-data-invalid:hover:border-muted-foreground/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:border-input disabled:bg-muted/70 disabled:text-muted-foreground data-disabled:cursor-not-allowed data-disabled:border-input data-disabled:bg-muted/70 data-disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/18 data-invalid:border-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive/18 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1',
  {
    variants: {
      size: controlSizes,
      font: {
        sans: 'font-sans',
        mono: 'font-mono text-xs',
      },
    },
    defaultVariants: {
      size: 'default',
      font: 'sans',
    },
  },
)

export type InputVariantProps = VariantProps<typeof baseInputVariants>

export function inputVariants({
  size,
  font,
  className,
}: InputVariantProps & { className?: string } = {}) {
  return cn(baseInputVariants({ size, font }), className)
}

export interface InputProps extends Omit<InputPrimitive.Props, 'size'>, InputVariantProps {}

export function Input({ className, size = 'default', font = 'sans', ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={mergeClassName(className, baseInputVariants({ size, font }))}
      {...props}
    />
  )
}
