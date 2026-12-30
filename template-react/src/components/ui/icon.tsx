import { iconPaths, iconStroke, type IconWeight } from './iconGeometry'

export type { IconWeight }
export type IconName = keyof typeof iconPaths

export interface IconProps {
  name: IconName
  size?: number
  weight?: IconWeight
  label?: string
  className?: string
}

// Decorative by default. Name the button itself when the icon is an action.
export function Icon({ name, size, weight, label, className }: IconProps) {
  return (
    <svg
      data-icon={name}
      data-no-autosize={size === undefined ? undefined : ''}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      width={size ?? 18}
      height={size ?? 18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={iconStroke(size, weight)}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}
