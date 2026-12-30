import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

const baseBadgeVariants = cva(
  'inline-flex shrink-0 items-center justify-center min-h-5 gap-1 rounded-sm px-1.5 py-0.5 text-xs leading-4 font-semibold',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        brand: 'bg-brand-soft text-brand-text',
        secondary: 'bg-soft text-foreground',
        outline: 'inset-ring inset-ring-border bg-card text-muted-foreground',
        success: 'bg-success-soft text-success',
        destructive: 'bg-destructive-soft text-destructive',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  },
)

export type BadgeVariantProps = VariantProps<typeof baseBadgeVariants>

export function badgeVariants({
  variant,
  className,
}: BadgeVariantProps & { className?: string } = {}) {
  return cn(baseBadgeVariants({ variant }), className)
}

const dotVariants = cva('size-1.5 rounded-full', {
  variants: {
    variant: {
      default: 'bg-primary-foreground',
      brand: 'bg-brand',
      secondary: 'bg-muted-foreground',
      outline: 'bg-muted-foreground',
      success: 'bg-success',
      destructive: 'bg-destructive',
    },
  },
  defaultVariants: {
    variant: 'secondary',
  },
})

export interface BadgeProps extends ComponentProps<'span'>, BadgeVariantProps {
  dot?: boolean
}

export function Badge({
  className,
  variant = 'secondary',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={badgeVariants({ variant, className })}
      {...props}
    >
      {dot && <span aria-hidden="true" className={dotVariants({ variant })} />}
      {children}
    </span>
  )
}
