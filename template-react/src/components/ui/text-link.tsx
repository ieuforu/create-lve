import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'
import { isExternalHref, newTabRel } from './linkTarget'

export interface TextLinkProps extends ComponentProps<'a'> {
  href: string
  /** Absolute HTTP(S) URLs open a new tab by default. An explicit target wins. */
  external?: boolean
  primary?: boolean
  underline?: boolean
}

export function TextLink({
  href,
  external = isExternalHref(href),
  target = external ? '_blank' : undefined,
  primary,
  underline = !primary,
  className,
  rel,
  ...props
}: TextLinkProps) {
  return (
    <a
      {...props}
      href={href}
      target={target}
      rel={target?.toLowerCase() === '_blank' ? newTabRel(rel) : rel}
      data-slot="text-link"
      className={cn(
        'cursor-pointer rounded-xs wrap-anywhere decoration-[max(1px,0.065em)] underline-offset-[0.1em] focus-visible:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none forced-colors:underline',
        primary ? 'text-brand-text hover:text-foreground' : 'text-inherit hover:text-current/80',
        underline ? 'underline decoration-current/70 hover:decoration-current' : 'hover:underline',
        className,
      )}
    />
  )
}
