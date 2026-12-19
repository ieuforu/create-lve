import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { controlSizes } from './controlSizes'
import { mergeClassName } from './mergeClassName'

const baseButtonVariants = cva(
  'inline-flex min-w-0 max-w-full cursor-pointer touch-manipulation items-center justify-center border border-transparent leading-snug font-medium tracking-[-0.015em] wrap-anywhere transition-[color,background-color,border-color,box-shadow,scale] motion-reduce:transition-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-disabled:not-data-disabled:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 data-disabled:cursor-not-allowed data-disabled:opacity-45',
  {
    variants: {
      variant: {
        default:
          'rounded-full bg-primary text-primary-foreground shadow-primary not-data-disabled:hover:bg-primary-hover',
        secondary:
          'rounded-lg bg-secondary text-secondary-foreground not-data-disabled:hover:bg-accent',
        outline:
          'rounded-full border-border bg-card text-foreground shadow-control not-data-disabled:hover:bg-accent aria-pressed:border-brand/20 aria-pressed:bg-brand-soft aria-pressed:text-brand-text aria-pressed:shadow-none aria-pressed:not-data-disabled:hover:bg-brand-soft',
        ghost:
          'rounded-full text-muted-foreground not-data-disabled:hover:bg-accent not-data-disabled:hover:text-foreground',
        destructive:
          'rounded-full bg-destructive text-destructive-foreground shadow-control not-data-disabled:hover:bg-destructive/90',
      },
      size: controlSizes,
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
