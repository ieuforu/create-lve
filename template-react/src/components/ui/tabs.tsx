import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cva, type VariantProps } from 'class-variance-authority'

import { mergeClassName } from './mergeClassName'
import styles from './tabs.module.css'

export function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={mergeClassName(
        className,
        'flex min-w-0 flex-col gap-3 data-[orientation=vertical]:flex-row',
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  'group/tabs-list relative inline-flex max-w-full items-center overflow-x-auto overflow-y-hidden data-[orientation=vertical]:shrink-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:overflow-x-hidden data-[orientation=vertical]:overflow-y-auto',
  {
    variants: {
      variant: {
        segmented:
          'w-fit gap-0.5 rounded-full bg-(--segment-track) p-0.5 data-[orientation=vertical]:rounded-2xl',
        underline:
          'w-full gap-4 border-b border-border data-[orientation=vertical]:w-fit data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e',
      },
      size: {
        sm: '[--tab-size:var(--control-sm)]',
        default: '[--tab-size:var(--control-md)]',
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
      className={mergeClassName(className, tabsListVariants({ variant, size }), styles.list)}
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

export function TabsTrigger({ className, children, ...props }: TabsPrimitive.Tab.Props) {
  const baseClass =
    'relative z-1 inline-flex min-h-(--tab-size) shrink-0 cursor-pointer items-center justify-center rounded-full px-4 py-1 text-sm font-medium text-muted-foreground transition-colors select-none motion-reduce:transition-none group-data-[size=sm]/tabs-list:px-3 group-data-[size=sm]/tabs-list:text-(length:--text-compact)/4.5 group-data-[variant=underline]/tabs-list:rounded-none group-data-[variant=underline]/tabs-list:px-0 group-data-[variant=underline]/tabs-list:focus-visible:-outline-offset-2 group-data-[variant=underline]/tabs-list:pb-3 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring group-data-[variant=segmented]/tabs-list:font-semibold group-data-[variant=segmented]/tabs-list:tracking-normal group-data-[variant=segmented]/tabs-list:focus-visible:outline-offset-0 data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled)'

  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={mergeClassName(className, baseClass)}
      {...props}
    >
      <span className="col-start-2 inline-flex items-center justify-center gap-2">{children}</span>
    </TabsPrimitive.Tab>
  )
}

export function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  const baseClass =
    'min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={mergeClassName(className, baseClass)}
      {...props}
    />
  )
}
