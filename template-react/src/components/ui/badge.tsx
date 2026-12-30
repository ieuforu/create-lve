import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'

const baseBadgeVariants = cva(
  [
    'inline-flex min-w-0 max-w-full items-center justify-center gap-1 rounded-sm px-(--badge-inset) align-middle font-semibold wrap-anywhere forced-colors:outline',
    '[&>svg]:shrink-0 [&>svg:not([data-no-autosize])]:size-(--badge-icon-size)',
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        brand: 'bg-brand-soft text-brand-text',
        secondary: 'bg-soft text-foreground',
        outline: 'inset-ring inset-ring-border bg-card text-muted-foreground',
        success: 'bg-success-soft text-success',
        warning: 'bg-warning-soft text-warning',
        destructive: 'bg-destructive-soft text-destructive',
      },
      size: {
        sm: 'min-h-4 py-px text-[0.6875rem]/3.5 [--badge-gutter:0.25rem] [--badge-icon-size:0.75rem]',
        md: 'min-h-5 py-0.5 text-xs/4 [--badge-gutter:0.375rem] [--badge-icon-size:0.875rem]',
        lg: 'min-h-6 py-0.5 text-(length:--text-compact)/5 [--badge-gutter:0.5rem] [--badge-icon-size:1rem]',
      },
      pill: {
        false: '[--badge-inset:var(--badge-gutter)]',
        true: 'rounded-full [--badge-inset:calc(var(--badge-gutter)+0.125rem)]',
      },
      align: {
        box: '',
        text: '-ms-(--badge-inset)',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
      pill: false,
      align: 'box',
    },
  },
)

export type BadgeVariantProps = VariantProps<typeof baseBadgeVariants>

export function badgeVariants({
  className,
  ...options
}: BadgeVariantProps & { className?: string } = {}) {
  return cn(baseBadgeVariants(options), className)
}

const dotVariants = cva('size-1.5 shrink-0 rounded-full', {
  variants: {
    variant: {
      default: 'bg-primary-foreground',
      brand: 'bg-brand',
      secondary: 'bg-muted-foreground',
      outline: 'bg-muted-foreground',
      success: 'bg-success',
      warning: 'bg-warning',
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
  size,
  align,
  pill,
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={badgeVariants({ variant, size, align, pill, className })}
      {...props}
    >
      {dot && <span aria-hidden="true" className={dotVariants({ variant })} />}
      {children}
    </span>
  )
}
