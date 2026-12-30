import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { Children, type ComponentProps, type MouseEvent, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import styles from './button.module.css'
import { buttonSizes, iconButtonSizes } from './controlSizes'
import { isExternalHref, newTabRel } from './linkTarget'
import { mergeClassName } from './mergeClassName'

const baseButtonVariants = cva(
  [
    styles.button,
    'relative inline-flex min-w-0 max-w-full cursor-pointer touch-manipulation items-center justify-center gap-1.5 px-(--button-gutter) text-center font-medium tracking-normal wrap-anywhere select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-(--opacity-disabled) data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled) forced-colors:border',
  ],
  {
    variants: {
      variant: {
        default: [styles.solid, 'rounded-full text-primary-foreground'],
        secondary: [styles.soft, 'rounded-full text-foreground'],
        outline: [styles.outline, 'rounded-full text-foreground aria-pressed:text-brand-text'],
        ghost: [
          styles.ghost,
          'rounded-full text-muted-foreground not-data-disabled:hover:text-foreground aria-expanded:text-foreground',
        ],
        destructive: [styles.destructive, 'rounded-full text-destructive-foreground'],
      },
      size: buttonSizes,
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonVariantProps = VariantProps<typeof baseButtonVariants>

interface ButtonAppearance extends ButtonVariantProps {
  /** Override the variant’s default shape. */
  pill?: boolean
  block?: boolean
  /** Hang the gutter outside a text column. Full-width actions keep both edges inside. */
  opticallyAlign?: 'start' | 'end'
}

export function buttonVariants({
  variant,
  size,
  pill,
  block,
  opticallyAlign,
  className,
}: ButtonAppearance & { className?: string } = {}) {
  return cn(
    baseButtonVariants({ variant, size }),
    pill === true && 'rounded-full',
    pill === false &&
      (size === 'sm'
        ? 'rounded-md [--button-gutter:calc(2.5*var(--spacing))]'
        : 'rounded-md [--button-gutter:calc(3*var(--spacing))]'),
    block && 'w-full',
    !block && opticallyAlign === 'start' && '-ms-(--button-gutter)',
    !block && opticallyAlign === 'end' && '-me-(--button-gutter)',
    className,
  )
}

export interface ButtonProps extends ButtonPrimitive.Props, ButtonAppearance {
  /** Keeps the accessible name and layout stable while an action is pending. */
  loading?: boolean
}

// Keep adjacent text (e.g. a label and count) together as one flex item.
// An element sibling lets CSS distinguish a leading icon from a trailing one.
function buttonLabel(children: ReactNode) {
  if (!Array.isArray(children)) return children
  const parts: ReactNode[] = []
  for (const child of Children.toArray(children)) {
    const last = parts.at(-1)
    if (typeof child === 'string' || typeof child === 'number') {
      if (typeof last === 'string') parts[parts.length - 1] = last + child
      else parts.push(String(child))
    } else parts.push(child)
  }
  return Children.map(parts, (part) =>
    typeof part === 'string' && part.trim() ? <span>{part}</span> : part,
  )
}

// Apps SDK UI's press curve keeps the travel small on wide buttons.
function pressScale(width: number) {
  if (width <= 80) return 0.96
  if (width <= 150) return 0.97
  if (width <= 220) return 0.98
  return width > 600 ? 0.995 : 0.985
}

function preparePress(target: HTMLElement) {
  target.style.setProperty('--button-press-scale', String(pressScale(target.offsetWidth)))
}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  pill,
  block,
  opticallyAlign,
  loading,
  disabled,
  focusableWhenDisabled,
  onPointerEnter,
  children,
  ...props
}: ButtonProps) {
  const label = buttonLabel(children)
  return (
    <ButtonPrimitive
      data-slot="button"
      {...props}
      onPointerEnter={(event) => {
        preparePress(event.currentTarget)
        onPointerEnter?.(event)
      }}
      disabled={loading || disabled}
      focusableWhenDisabled={focusableWhenDisabled ?? (loading && !disabled)}
      aria-busy={loading || props['aria-busy']}
      className={mergeClassName(
        className,
        buttonVariants({ variant, size, pill, block, opticallyAlign }),
      )}
    >
      {loading === undefined ? (
        label
      ) : (
        <>
          <span
            className={cn(
              'inline-flex min-w-0 items-center justify-center gap-[inherit]',
              loading && 'opacity-0',
            )}
          >
            {label}
          </span>
          {loading && (
            <span
              aria-hidden="true"
              data-slot="spinner"
              className="absolute size-(--icon-size) rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin"
            />
          )}
        </>
      )}
    </ButtonPrimitive>
  )
}

export interface ButtonLinkProps extends ComponentProps<'a'>, ButtonAppearance {
  href: string
  /** Absolute HTTP(S) URLs open a new tab unless overridden. An explicit target takes precedence. */
  external?: boolean
  disabled?: boolean
}

function cancelActivation(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  event.stopPropagation()
}

export function ButtonLink({
  href,
  external = isExternalHref(href),
  target = external ? '_blank' : undefined,
  rel,
  disabled,
  className,
  variant,
  size,
  pill,
  block,
  opticallyAlign,
  onPointerEnter,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      data-slot="button-link"
      {...props}
      href={disabled ? undefined : href}
      target={disabled ? undefined : target}
      rel={disabled ? undefined : target?.toLowerCase() === '_blank' ? newTabRel(rel) : rel}
      data-disabled={disabled ? '' : undefined}
      {...(disabled && {
        role: 'link',
        'aria-disabled': true,
        tabIndex: undefined,
        onClickCapture: cancelActivation,
        onAuxClickCapture: cancelActivation,
      })}
      onPointerEnter={(event) => {
        if (!disabled) preparePress(event.currentTarget)
        onPointerEnter?.(event)
      }}
      className={buttonVariants({ variant, size, pill, block, opticallyAlign, className })}
    >
      {buttonLabel(children)}
    </a>
  )
}

export interface IconButtonProps extends ButtonProps {
  'aria-label': string
}

export function IconButton({
  size = 'default',
  variant = 'ghost',
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      data-slot="icon-button"
      variant={variant}
      size={size}
      className={mergeClassName(
        className,
        iconButtonSizes[size ?? 'default'],
        '[--button-icon-size:var(--icon-size)]',
      )}
      {...props}
    />
  )
}
