import { DirectionProvider } from '@base-ui/react/direction-provider'
import { useSuspenseQuery } from '@tanstack/react-query'
import { QueryBoundary } from '#/components/QueryBoundary'
import { Button } from '#/components/ui/button'
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from '#/components/ui/dialog'
import { Popover, PopoverTrigger, PopoverContent, PopoverTitle } from '#/components/ui/popover'
import { Menu, MenuTrigger, MenuItem, MenuContent } from '#/components/ui/menu'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '#/components/ui/tabs'
import { Toolbar, ToolbarButton, ToolbarSeparator } from '#/components/ui/toolbar'
import { useBreakpoint } from '#/lib/useBreakpoint'
import { MintChecks } from './MintChecks'
import { titleQuery, panelQuery } from './queries'

function Panel() {
  const { data } = useSuspenseQuery(panelQuery)
  return <p>{data}</p>
}

export function ContractsPage() {
  const { data } = useSuspenseQuery(titleQuery)
  return (
    <main>
      <h1>{data}</h1>
      <QueryBoundary
        pending={<p>Loading</p>}
        fallback={({ reset }) => <Button onClick={reset}>Retry panel</Button>}
      >
        <Panel />
      </QueryBoundary>
      <Dialog>
        <DialogTrigger render={<Button />}>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <Popover>
            <PopoverTrigger render={<Button />}>Nested details</PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Nested panel</PopoverTitle>
            </PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
      <Menu>
        <MenuTrigger render={<Button />}>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem>First</MenuItem>
          <MenuItem disabled>Disabled</MenuItem>
          <MenuItem>Last</MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger render={<Button />}>Details</PopoverTrigger>
        <PopoverContent
          positionerProps={{ collisionPadding: 12, className: () => 'contract-positioner' }}
        >
          <PopoverTitle>More details</PopoverTitle>
        </PopoverContent>
      </Popover>
      {(['horizontal', 'vertical'] as const).map((orientation) =>
        (['segmented', 'underline'] as const).map((variant) => (
          <Tabs key={orientation + variant} orientation={orientation} defaultValue="a">
            <TabsList aria-label={orientation + ' ' + variant} variant={variant}>
              <TabsTrigger value="a">Alpha</TabsTrigger>
              <TabsTrigger value="b">Beta</TabsTrigger>
            </TabsList>
            <TabsContent value="a">First panel</TabsContent>
            <TabsContent value="b">Second panel</TabsContent>
          </Tabs>
        )),
      )}
      <div className="max-w-lg">
        <output aria-label="Wide phone">{useBreakpoint('phone') ? 'wide' : 'base'}</output>
        <span className="hidden phone:inline">Wide layout</span>
        <Toolbar aria-label="Arrange">
          <ToolbarButton>Align left</ToolbarButton>
          <ToolbarButton>Center</ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton>Distribute</ToolbarButton>
        </Toolbar>
      </div>
      <DirectionProvider direction="rtl">
        <Tabs dir="rtl" defaultValue="a">
          <TabsList aria-label="RTL">
            <TabsTrigger value="a">Start</TabsTrigger>
            <TabsTrigger value="b">Next</TabsTrigger>
          </TabsList>
          <TabsContent value="a">First panel</TabsContent>
          <TabsContent value="b">Second panel</TabsContent>
        </Tabs>
      </DirectionProvider>
      <MintChecks />
    </main>
  )
}
