import { buttonVariants } from './button'
import { iconButtonSizes } from './controlSizes'
import { Icon } from './icon'

// Keep Base UI's own Close element, focus handling and keyboard semantics.
export const closeButtonClass = buttonVariants({
  variant: 'ghost',
  className: `absolute top-2 end-2 ${iconButtonSizes.default}`,
})

export function CloseIcon() {
  return <Icon name="close" size={16} className="size-(--icon-size)" />
}
