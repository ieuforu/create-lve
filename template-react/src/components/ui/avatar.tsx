import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

export interface AvatarProps {
  /** Accessible name, including the full count for an overflow avatar. */
  name: string
  src?: string
  /** Hide the avatar when adjacent text already identifies the person. */
  decorative?: boolean
  className?: string
  /** Diameter in pixels. Defaults to 2.25rem. */
  size?: number
  icon?: ReactNode
  overflowCount?: number
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 0 })

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (
    [parts[0], parts.length > 1 ? parts.at(-1) : '']
      .map((word) => graphemes.segment(word ?? '').containing(0)?.segment)
      .join('')
      .toUpperCase() || '?'
  )
}

export function Avatar({
  name,
  src,
  decorative,
  className,
  size,
  icon,
  overflowCount = 0,
}: AvatarProps) {
  const diameter = size && size > 0 && Number.isFinite(size) ? size : undefined
  const count =
    !icon && Number.isSafeInteger(overflowCount) && overflowCount > 0
      ? '+' + compact.format(overflowCount).toLowerCase()
      : ''

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        'relative @container/avatar inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary align-middle leading-none font-semibold text-secondary-foreground select-none',
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border',
        className,
      )}
      style={{ width: diameter, height: diameter }}
    >
      <AvatarPrimitive.Fallback
        aria-hidden="true"
        dir={count ? 'ltr' : undefined}
        style={count ? { fontSize: Math.min(37, 108 / count.length) + 'cqi' } : undefined}
        className="grid place-items-center text-[37cqi] whitespace-nowrap [&>svg:not([data-no-autosize])]:size-[55cqi]"
      >
        {icon || count || initials(name)}
      </AvatarPrimitive.Fallback>
      {src && (
        <AvatarPrimitive.Image
          key={src}
          keepMounted
          src={src}
          alt=""
          className={({ imageLoadingStatus }) =>
            cn(
              'pointer-events-none absolute inset-0 size-full object-cover',
              imageLoadingStatus === 'loaded' ? 'motion-safe:transition-opacity' : 'opacity-0',
            )
          }
        />
      )}
    </AvatarPrimitive.Root>
  )
}
