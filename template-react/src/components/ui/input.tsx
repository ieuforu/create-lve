import { Input as InputPrimitive } from '@base-ui/react/input'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { mergeClassName } from './mergeClassName'

const baseInputVariants = cva(
  'flex w-full min-w-0 rounded-md border border-input bg-card text-foreground shadow-input transition-[border-color,box-shadow,background-color] outline-none placeholder:text-muted-foreground/75 hover:border-muted-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:border-input disabled:bg-muted/70 disabled:text-muted-foreground data-disabled:cursor-not-allowed data-disabled:border-input data-disabled:bg-muted/70 data-disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/18 data-invalid:border-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive/18 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-1',
  {
    variants: {
      size: {
        sm: 'min-h-7.5 px-2.5 py-1 text-xs',
        default: 'min-h-8.5 px-3 py-1.5 text-[13px]',
        lg: 'min-h-10 px-3.5 py-2 text-sm',
      },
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
