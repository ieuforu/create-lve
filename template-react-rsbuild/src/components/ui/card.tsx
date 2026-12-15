import type { ComponentProps } from 'react'

import { cx } from '#/lib/utils'

import styles from './card.module.css'

export type CardVariant = 'default' | 'subtle'
export type CardSize = 'default' | 'sm'

export interface CardProps extends ComponentProps<'section'> {
  variant?: CardVariant
  size?: CardSize
}

export function Card({ className, variant = 'default', size = 'default', ...props }: CardProps) {
  return (
    <section
      data-slot="card"
      data-variant={variant}
      data-size={size}
      className={cx(styles.root, className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cx(styles.header, className)} {...props} />
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 data-slot="card-title" className={cx(styles.title, className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="card-description" className={cx(styles.description, className)} {...props} />
}

export function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-action" className={cx(styles.action, className)} {...props} />
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cx(styles.content, className)} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cx(styles.footer, className)} {...props} />
}
