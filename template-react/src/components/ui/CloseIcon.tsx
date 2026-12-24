import { buttonVariants } from './button'
import { iconButtonSizes } from './controlSizes'

// Keep Base UI's own Close element, focus handling and keyboard semantics.
export const closeButtonClass = buttonVariants({
  variant: 'ghost',
  className: `absolute top-2 end-2 ${iconButtonSizes.default}`,
})

export function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-(--icon-size)" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
