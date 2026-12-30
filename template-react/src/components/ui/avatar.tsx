import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type ComponentProps,
  type ReactNode,
} from 'react'

import { cn } from '#/lib/utils'

const AvatarSize = createContext<number | undefined>(undefined)

function validSize(size?: number) {
  return size && size > 0 && Number.isFinite(size) ? size : undefined
}

export interface AvatarGroupProps extends ComponentProps<'span'> {
  /** Which end of the group paints on top. The reading order stays the same. */
  stack?: 'start' | 'end'
  /** Default diameter in pixels. An individual avatar may override it. */
  size?: number
}

export function AvatarGroup({
  stack = 'start',
  size,
  className,
  children,
  ...props
}: AvatarGroupProps) {
  return (
    <span
      role="group"
      data-slot="avatar-group"
      data-stack={stack}
      className={cn('isolate inline-flex items-center align-middle', className)}
      {...props}
    >
      <AvatarSize value={size}>
        {Children.map(children, (child, index) =>
          isValidElement(child) ? (
            <span
              className={cn(
                'inline-flex shrink-0 rounded-full ring-card not-first:-ms-2',
                stack === 'start' ? 'not-last:ring-3' : 'not-first:ring-3',
              )}
              style={{ zIndex: stack === 'start' ? -index : index }}
            >
              {child}
            </span>
          ) : null,
        )}
      </AvatarSize>
    </span>
  )
}

export interface AvatarProps {
  /** Accessible name, including the full count for an overflow avatar. */
  name: string
  src?: string
  /** Hide the avatar when adjacent text already identifies the person. */
  decorative?: boolean
  className?: string
  /** Diameter in pixels. Defaults to 1.75rem. */
  size?: number
  icon?: ReactNode
  overflowCount?: number
  /** Show the first initial, or the first and last for a two-letter monogram. */
  initialsCount?: 1 | 2
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 0 })

function initials(name: string, count: 1 | 2) {
  const parts = name.trim().split(/\s+/)
  return (
    [parts[0], count === 2 && parts.length > 1 ? parts.at(-1) : '']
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
  initialsCount = 1,
}: AvatarProps) {
  const groupSize = useContext(AvatarSize)
  const diameter = validSize(size) ?? validSize(groupSize)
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
      className={({ imageLoadingStatus }) =>
        cn(
          'relative @container/avatar inline-grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary align-middle leading-none font-semibold text-secondary-foreground select-none',
          imageLoadingStatus === 'loaded' &&
            'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-[light-dark(var(--mint-alpha-04),var(--mint-alpha-16))]',
          className,
        )
      }
      style={{ width: diameter, height: diameter }}
    >
      <AvatarPrimitive.Fallback
        aria-hidden="true"
        dir={count ? 'ltr' : undefined}
        style={count ? { fontSize: Math.min(45, 112 / count.length) + 'cqi' } : undefined}
        className={cn(
          'grid place-items-center whitespace-nowrap [&>svg:not([data-no-autosize])]:size-[70cqi]',
          initialsCount === 2 ? 'text-[37cqi]' : 'text-[50cqi]',
        )}
      >
        {icon || count || initials(name, initialsCount)}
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
