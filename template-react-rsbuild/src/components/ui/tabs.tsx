import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'

import { composeClassName } from '#/lib/utils'

import styles from './tabs.module.css'

export type TabsListVariant = 'segmented' | 'underline'
export type TabsListSize = 'sm' | 'default'

export function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={composeClassName(styles.root, className)}
      {...props}
    />
  )
}

export interface TabsListProps extends TabsPrimitive.List.Props {
  variant?: TabsListVariant
  size?: TabsListSize
}

export function TabsList({
  className,
  variant = 'segmented',
  size = 'default',
  children,
  ...props
}: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={composeClassName(styles.list, className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        data-variant={variant}
        className={styles.indicator}
      />
    </TabsPrimitive.List>
  )
}

export function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={composeClassName(styles.trigger, className)}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={composeClassName(styles.content, className)}
      {...props}
    />
  )
}
