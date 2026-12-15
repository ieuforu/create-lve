import { Switch as SwitchPrimitive } from '@base-ui/react/switch'

import { composeClassName } from '#/lib/utils'

import styles from './switch.module.css'

export type SwitchSize = 'sm' | 'default'

export interface SwitchProps extends SwitchPrimitive.Root.Props {
  size?: SwitchSize
}

export function Switch({ className, size = 'default', ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={composeClassName(styles.root, className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={styles.thumb} />
    </SwitchPrimitive.Root>
  )
}
