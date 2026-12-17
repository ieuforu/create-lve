import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { mergeClassName } from './mergeClassName'

const baseButtonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-[13px] leading-none font-medium tracking-[-0.005em] transition-[color,background-color,border-color,box-shadow,transform] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring not-disabled:not-data-disabled:active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 data-disabled:cursor-not-allowed data-disabled:opacity-45',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-primary not-data-disabled:hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground not-data-disabled:hover:bg-accent',
        outline:
          'border-input bg-card text-foreground shadow-control not-data-disabled:hover:bg-muted/70',
        ghost:
          'text-muted-foreground not-data-disabled:hover:bg-accent not-data-disabled:hover:text-foreground',
        destructive:
          'bg-destructive text-destructive-foreground shadow-control not-data-disabled:hover:bg-destructive/90',
      },
      size: {
        sm: 'min-h-7.5 gap-1.5 px-2.5 py-1 text-xs',
        default: 'min-h-8.5 gap-1.5 px-3.5 py-1.5',
        lg: 'min-h-10 gap-2 px-4.5 py-2 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonVariantProps = VariantProps<typeof baseButtonVariants>

export function buttonVariants({
  variant,
  size,
  className,
}: ButtonVariantProps & { className?: string } = {}) {
  return cn(baseButtonVariants({ variant, size }), className)
}

export interface ButtonProps extends ButtonPrimitive.Props, ButtonVariantProps {}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={mergeClassName(className, baseButtonVariants({ variant, size }))}
      {...props}
    />
  )
}
