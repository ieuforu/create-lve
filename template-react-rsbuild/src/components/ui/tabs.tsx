import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import styles from './tabs.module.css'

export function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={
        typeof className === 'function'
          ? (state) => cn('flex flex-col gap-3', className(state))
          : cn('flex flex-col gap-3', className)
      }
      {...props}
    />
  )
}

const tabsListVariants = cva(
  'group/tabs-list relative inline-flex max-w-full items-center overflow-x-auto overflow-y-hidden',
  {
    variants: {
      variant: {
        segmented: 'gap-0.5 rounded-md border border-border bg-muted p-0.75',
        underline: 'w-full gap-4 border-b border-border',
      },
      size: {
        sm: '',
        default: '',
      },
    },
    defaultVariants: {
      variant: 'segmented',
      size: 'default',
    },
  },
)

export interface TabsListProps
  extends TabsPrimitive.List.Props, VariantProps<typeof tabsListVariants> {}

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
      className={
        typeof className === 'function'
          ? (state) => cn(tabsListVariants({ variant, size }), className(state))
          : cn(tabsListVariants({ variant, size }), className)
      }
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
  const baseClass =
    'relative z-1 inline-flex min-h-7.5 shrink-0 cursor-pointer items-center justify-center rounded-sm px-2.5 py-1 text-[13px] font-medium text-muted-foreground transition-colors select-none group-data-[size=sm]/tabs-list:min-h-6.5 group-data-[size=sm]/tabs-list:px-2 group-data-[size=sm]/tabs-list:text-xs group-data-[variant=underline]/tabs-list:px-0 group-data-[variant=underline]/tabs-list:pb-2.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-45'

  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  const baseClass =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    />
  )
}
