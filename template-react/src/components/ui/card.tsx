import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'
import { typography } from './typography'

export function CardFrame({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-frame"
      className={cn(
        'flex min-w-0 flex-col gap-2 rounded-2xl bg-muted p-2 inset-ring inset-ring-border',
        className,
      )}
      {...props}
    />
  )
}

export function CardFrameFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-frame-footer"
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 ps-2 text-sm wrap-anywhere text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

const cardVariants = cva(
  'group/card flex min-w-0 flex-col overflow-hidden rounded-lg border border-border text-card-foreground wrap-anywhere',
  {
    variants: {
      variant: {
        default: 'bg-card shadow-card',
        subtle: 'bg-muted shadow-none',
      },
      size: {
        default: '',
        sm: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface CardProps extends ComponentProps<'section'>, VariantProps<typeof cardVariants> {}

export function Card({ className, variant = 'default', size = 'default', ...props }: CardProps) {
  return (
    <section
      data-slot="card"
      data-variant={variant}
      data-size={size}
      className={cn(cardVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'grid auto-rows-min items-start gap-1 px-[clamp(1rem,6.25%,1.25rem)] pt-5 pb-4 group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:pt-4 group-data-[size=sm]/card:pb-3 has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_fit-content(50%)]',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 data-slot="card-title" className={cn(typography.subtitle, className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="card-description"
      className={cn(typography.description, 'text-muted-foreground', className)}
      {...props}
    />
  )
}

export function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        'col-start-2 row-span-2 row-start-1 min-w-0 max-w-full self-start justify-self-end',
        className,
      )}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        'px-[clamp(1rem,6.25%,1.25rem)] pb-5 group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:pb-4',
        className,
      )}
      {...props}
    />
  )
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted px-[clamp(1rem,6.25%,1.25rem)] py-3 group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:py-2',
        className,
      )}
      {...props}
    />
  )
}
