# React Starter

## Start your app

1. Run `pnpm install` if you skipped installation, then `pnpm dev`.
2. Replace `src/features/home/HomePage.tsx`. Keep the `HomePage` export or
   update the import in `src/routes/index.tsx`. Once you remove the starter
   artwork, delete the unused `Circuit.tsx`, `circuit.module.css`,
   `react-vite.svg` and `layers.svg` beside it.
3. Set the language, title and description in `index.html` and replace
   `public/favicon.svg`.
4. Vite forwards `/api` requests to `http://localhost:3000` during development.
   Change the proxy target in `vite.config.ts` or copy `.env.example` to
   `.env.local` and set `VITE_API_URL` to a public API base URL. Restart
   the dev server after changing it.

## Flow

```text
request → route → feature → ui + query
```

- `src/routes` maps URLs to features and may define loaders or guards.
- `src/features` owns pages, domain UI, data access, types and feature styles.
- `src/components/ui` contains reusable primitives.
- `src/app` wires application-wide providers and routing.
- `src/lib` contains shared infrastructure.

Start a feature with the smallest useful file set. Add internal `components`,
`queries`, `mutations`, `schema` or `types` only when those boundaries become
real. Features do not import one another. Oxlint enforces the primary
dependency boundaries.

Use TanStack Query for server state, TanStack Router for URL state and React
for local interactions. If a draft or client task must outlive its component,
keep a store in the feature. Create it with `createStore` from `#/lib/store`
and read it with `useStore` from `#/lib/useStore`. Move a model, its rules or
its store to `src/domain/<name>` only when a second feature needs it. Keep
domain code independent of React.

## Stack

- React 19 and React Compiler
- Vite 8
- TypeScript with `tsrs` for type checking
- TanStack Router and Query
- Local Base UI (`@base-ui/react`) primitives, Mint `light-dark()` semantic tokens, Tailwind CSS v4, `cn`, and `cva`
- Vitest, Testing Library, Oxlint (`ds/no-restyle`), and Oxfmt

## Check and deploy

Run `pnpm check` for formatting, lint, types and unit tests. Install Chromium
once with `pnpm exec playwright install chromium`, then run `pnpm test:e2e`
to check navigation against a production build. Tests for the starter layout
and copy live upstream in create-lve, so you can replace the home page
without editing tests.

Route generation runs as part of the typecheck, test and build commands. Do not
edit or commit `src/routeTree.gen.ts`.

Run `pnpm build` and publish `dist/`. Configure your host to serve
`index.html` for client-side routes on direct visits. Keep API and asset
requests outside this fallback. Set `Cache-Control: no-cache` on HTML so
a reload can pick up new hashed assets after a deployment. If the entry
script or a route chunk fails to load, the user can reload the current URL.
Ordinary loader failures offer an in-place retry.

## Adding a feature

`src/lib/http.ts` provides a typed Ky client for API requests. TanStack Query owns
retry policy. Ky retries are disabled by default to prevent multiplied attempts.

Define the query once inside the feature. For example, a project detail page
can share the same cache key across navigation and rendering. Forward the Query
signal so explicit cancellation reaches Ky. Leaving a route does not by itself
cancel a shared loader request.

```ts
import { queryOptions } from '@tanstack/react-query'
import { apiGetRequired } from '#/lib/http'

export function projectQuery(id: string) {
  return queryOptions({
    queryKey: ['projects', 'detail', id],
    queryFn: ({ signal }) =>
      apiGetRequired<{ name: string }>(`projects/${encodeURIComponent(id)}`, { signal }),
  })
}
```

In the route loader, start independent reads in parallel and wait only for
required content. Import `noop` from `@tanstack/react-query`.

```ts
const { queryClient } = context
void queryClient.query(panelQuery(params.id)).catch(noop)
await queryClient.query({ ...projectQuery(params.id), staleTime: 'static' })
```

The loader reuses cached data when available. To wait for stale data to
refresh, use `await queryClient.query(projectQuery(params.id))` instead.
In the feature, read `useSuspenseQuery(projectQuery(id))`. `apiGetRequired`
rejects empty responses. Validate untrusted JSON in the query function before
caching it.

Wrap the panel in `QueryBoundary` from `#/components/QueryBoundary` so it
can retry without restarting the whole page.

```tsx
<QueryBoundary
  resetKey={id}
  pending={<p>Loading activity…</p>}
  fallback={({ reset }) => <Button onClick={reset}>Retry activity</Button>}
>
  <ActivityPanel id={id} />
</QueryBoundary>
```

### Interactive features

- **Frequent updates.** Subscribe in the smallest view that needs the value.
  Select a primitive or an existing reference. Reuse unchanged rows when a
  list grows. Process every event, even when batching display updates by frame.
- **Concurrent writes.** Serialize conflicting edits to a record or reconcile
  them with server state. Undo only the failed edit, keep newer changes and
  show only feedback that still applies.
- **Scrolling.** Keep [Router scroll restoration](https://tanstack.com/router/latest/docs/guide/scroll-restoration)
  per history entry on ordinary pages. If a list restores its own position,
  avoid a second adjustment by the router or browser. Keep the first visible
  row’s ID and offset when earlier rows load or resize.
- **Submissions.** Send clicks, form submissions and shortcuts through one
  action that filters duplicates. Ignore submit-key auto-repeat and Enter
  used to confirm IME input. Decide which tasks continue across navigation.
  Discard late results from cancelled or replaced tasks.

## UI and tooling

`pnpm typecheck` uses `tsrs` against the pinned TypeScript 7.1 baseline. Both
`pnpm check` and `pnpm build` call it.

`src/components/ui` ships local Base UI primitives driven by Mint
`light-dark()` semantic tokens in `src/styles.css` and guarded by
`ds/no-restyle` (`oxlint-ds-plugin.mjs`), so visual customization happens via
CSS variables in `src/styles.css` or formal `cva` variants in
`src/components/ui` without external CLI wrappers.

Mint adapts [Apps SDK UI 0.2.2](./THIRD_PARTY_NOTICES.md) to Base UI.
The template owns the styles and requires no SDK runtime. Buttons keep their
labels still on press. Inline icons use 18px with a 1px optical adjustment
at the ends. Use `data-no-autosize` on an SVG to keep its own size.
`IconButton` keeps a 16px icon. `Input` and `SelectTrigger` support
`variant="soft"` for filled fields and default to `outline`. An editable input
has a rounded rectangle and a single focus border. A select uses a pill
with paired chevrons. Its menu reserves a column for the selected mark.
Horizontal segmented tabs align with the corresponding button height,
including the 2px track inset.

Import `Icon` from `#/components/ui/icon` for the bundled Emspace glyphs.
An explicit size, as in `<Icon name="search" size={16} weight="medium" />`,
keeps the glyph at that size inside a button. Otherwise the button chooses
its size. Icons are decorative by default. Name an icon-only action on its
button, and use `label` on a standalone icon with meaning. The SVG data
ships with the app and works independently of Emspace.

### Badges and actions

Use `Badge` for a short status. Its `sm`, `md` and `lg` sizes reserve 20, 22
and 24px at the default text size. Direct icons follow the badge size.
Add `dot` for a status marker or `pill` for fully rounded ends. At a column
edge, `align="text"` moves the leading padding into the gutter.

Import `Button` and `ButtonLink` from `#/components/ui/button`. Use a button
for an action and a link for a destination. Both accept `variant`, `size`,
`pill` and `block`. A ghost action beside a text column can use
`opticallyAlign="start"` or `"end"`. Leave room for the padding on that side.
Full-width controls ignore optical alignment.

```tsx
import { createLink } from '@tanstack/react-router'
import { ButtonLink } from '#/components/ui/button'

const HomeLink = createLink(ButtonLink)

export function Navigation() {
  return (
    <nav>
      <HomeLink to="/" variant="outline">
        Home
      </HomeLink>
      <ButtonLink href="/guide.pdf" external>
        Read guide
      </ButtonLink>
    </nav>
  )
}
```

Relative links stay in the current tab. Absolute HTTP(S) links open a new tab
with `noopener noreferrer`. Use `external={false}` for same-tab navigation or
`external` to open a relative URL in a new tab.
An explicit `target` wins. Disabled links have no destination or tab stop.
Use `<Button loading={saving}>` to block repeat activation of that button
while preserving its label width and keyboard focus. If a control accepts
further edits while saving, keep it enabled and show progress separately.

### Fields and feedback

- Use `Input` with `startAdornment` or `endAdornment` for icons and units. Clicking a gutter places the caret at that edge. Use `autoSelect` on `Input` or `Textarea` for inline renaming. Bind `value` and pass `onClear={() => setQuery('')}` for a clear action. A controlled `SelectTrigger` can use `onClear={() => setValue(null)}`. Use `clearLabel` to localize the action.
- Use `<Textarea autoResize maxRows={7} />` for notes. The default height is three rows. Extra lines scroll within the field. Without `autoResize` users can drag the bottom edge.
- Use `TagInput` with `label`, `value` and `onValueChange` for free-form strings. Enter, commas, Space and Tab commit tags. Use `allowSpaces` for typed phrases. Multiline pastes skip duplicates and preserve excess text when `maxTags` is reached. An empty Backspace focuses the last tag before deleting it on the next press. Use `validator` and `invalidLabel` to flag invalid tags without discarding them.
- Use `SegmentedControl` for one value from short `{ value, label, disabled? }` options. Supply `label`, `value` and `onValueChange`. Arrows move focus, Space or Enter selects. Use `activation="automatic"` for radio-style selection on focus. Use `block` for equal segments across the container. Use `Tabs` for content panels.
- Use `Slider` with a visible `label`, numeric `value` and `onValueChange`. Use `unit="%"` to label the value and `resetValue` to offer a reset action. Optional `marks` show reference points. Use `step` to control increments. Shift uses `largeStep` (ten steps by default). The numeric value updates after a 250 ms pause or on blur. A custom `formatValue` displays read-only text.
- Use `EmptyMessage` with a recovery action for empty results. Use `Skeleton` while content loads, `Spinner` for an indeterminate wait and `Progress` for measured work. Use `LoadingDots` beside a status message. For `CircularProgress`, supply a `label` and omit `value` until progress is measurable.
- Use `TextLink` in prose. Inside a menu, group `MenuSubTrigger` and `MenuSubContent` within `MenuSub`. Menus skip disabled actions on arrow navigation and allow outside clicks by default. Use `modal` to block those clicks. Popovers initially focus the panel unless you supply `initialFocus`. Group nearby hints in `TooltipProvider`. Keep essential information visible outside tooltips.

### Selection, code and dates

For mutually exclusive options, `RadioGroup` lays out choices horizontally by default. Set `orientation="vertical"` for a list.

Use a labelled `Checkbox` for each option. For a group, derive `checked` from all options and `indeterminate` from a partial selection. Update the children in `onCheckedChange`. Only checked fields submit.

Open a closed `Select`, `DatePicker` or `DateRangePicker` with Space or an up/down arrow. Enter confirms inside the popup. Typing on a closed select leaves its value unchanged. Search is enabled above 15 initial `items`. Set `searchable` from the first render for asynchronous or JSX-only lists. Changing it remounts the control. Search results can highlight disabled options, but Enter cannot select them. Localize `searchLabel` and `emptyMessage` on `SelectContent`.

Use `<CopyButton aria-label="Copy link" copyValue={url} />` for a standalone action. `CopyTooltip` wraps non-interactive content in a button. Both come from `#/components/ui/copy-tooltip`.

Pass raw text to `CodeBlock`. Repeated clicks during copy confirmation are ignored. A language enables lazy highlighting, with plain text as the fallback. Use `wrap` for long lines or `copyable={false}` to hide the copy action. If clipboard access fails, the source is selected for manual copying.

```tsx
import { useState } from 'react'
import { CodeBlock } from '#/components/ui/code-block'
import { DatePicker } from '#/components/ui/date-picker'

function DueDate() {
  const [date, setDate] = useState('2024-01-31')
  return (
    <>
      <DatePicker
        label="Due date"
        name="due"
        value={date}
        onValueChange={setDate}
        min="2024-01-01"
        max="2024-03-31"
      />
      <CodeBlock title="Payload" language="json">
        {JSON.stringify({ due: date })}
      </CodeBlock>
    </>
  )
}
```

`DatePicker` takes calendar dates in `YYYY-MM-DD`. Clearing returns `''`. Both pickers support `clearable` to show a separate reset button and `clearLabel` for its accessible name. Invalid or out-of-range values appear empty. Reversed bounds disable the field. Set `triggerShowIcon={false}` to hide the icon. The English calendar starts on Sunday. Arrow keys move by day or week, Page Up and Page Down by month, and Shift with either by year. Enter commits and Escape cancels.

For an interval, import `DateRangePicker` and `type DateRange` from `#/components/ui/date-range-picker`. Use `DateRange | undefined` for the controlled value. The first date starts a preview. An earlier second date restarts the preview. Choose the same or a later date to commit `{ start, end }` and keep the calendar open. Use `allowReverse` to accept reversed endpoints and `closeOnSelect` to dismiss on commit. Escape cancels a draft and Clear returns `undefined`. A `maxRangeDays` limit includes both endpoints. Each shortcut supplies `label`, `start` and `end`. Read both dates in order with `formData.getAll(name)`.

The range picker shows two months from 576px and moves shortcuts to a side column from 768px. Set `triggerStepperUnit="month"` to step through months from the trigger.

### Layout transitions

Import `AnimateLayout` and `AnimateLayoutGroup` from `#/components/ui/animate-layout`.
Use `<AnimateLayout open={expanded} returnFocusRef={triggerRef}>` to preserve a draft across collapses. Put padding on the child. Closed content is inert but its fields still submit. Disable fields to omit them.
For a reorderable list, pass stable keyed children directly to `<AnimateLayoutGroup as="ul">` in reading order. Both respect reduced motion.

### Inline notices and avatars

Import `Alert` and `Avatar` from `#/components/ui/alert` and
`#/components/ui/avatar`. The alert keeps actions beside short messages
and moves them below the text in narrow panels. For longer copy, set
`actionsPlacement="bottom"`. The default is a neutral outline. Use a tinted surface with `variant="soft"`
or `indicator={false}` when another element already signals the status.

```tsx
<Alert
  tone="danger"
  role="alert"
  title="Upload failed"
  actions={
    <Button size="sm" variant="outline" onClick={retry}>
      Retry
    </Button>
  }
>
  Check your connection and try again.
</Alert>
```

The `danger` tone defaults to `alert`, other tones to `note`. Use `role="note"`
for static errors and `role="status"` for routine updates. Supported
tones are `neutral`, `info`, `success`, `warning` and `danger`.

`<Avatar name="Mei Chen" src={photoUrl} size={40} />` reserves its diameter
in pixels (default 1.75rem). While loading or on failure it shows a supplied
`icon`, a positive `overflowCount` or a single initial, in that order. Set `initialsCount={2}` to show two initials. Give counts a
full label such as `<Avatar name="1,200 more members" overflowCount={1200} />`.
Set `decorative` when adjacent text already gives the same information. Wrap avatars in `<AvatarGroup aria-label="Reviewers" size={36}>` from the same module to stack them at a shared diameter.

## Appearance

The page follows the system by default. Use `setTheme('light' | 'dark' | 'system')`
from `#/lib/theme` for an explicit preference. The starter button toggles the
rendered scheme and resumes following the system when the two match.
The inline script restores a saved preference before the app loads. Open tabs
share changes through the storage event.

For a local override, use `data-theme="light"` or `data-theme="dark"`. CSS
tokens and Tailwind's `dark:` use the nearest scope. If the section opens
portals, wrap it in `ThemeScope` so its popups inherit the same appearance.

```tsx
import { ThemeScope } from '#/components/ui/theme-scope'

;<ThemeScope value="dark" className="bg-background p-4">
  <ProjectSettings />
</ThemeScope>
```

Use `getDocumentTheme()` from `#/lib/theme` for a snapshot and
`useDocumentTheme()` from `#/lib/useDocumentTheme` for a live document value.
Both return `light` or `dark`. For local styling, prefer semantic tokens.

## Design tokens

Choose semantic utilities such as `bg-card`, `text-foreground` and
`border-border` in features. In `src/styles.css`, Mint builds these roles
from fixed grays (`--mint-gray-*`) and translucent ink (`--mint-alpha-*`)
that follows the local color scheme.

For new primitives, map each interaction to a role. For example, a primary
button uses `--primary`, `--primary-hover` and `--primary-active`. An outline
toggle uses `aria-pressed` for its persistent selection. While selected,
`--brand-soft-hover` and `--brand-soft-active` keep pointer feedback visible
over `--brand-soft`.

`Input` and `SelectTrigger` share `fieldBase` and `fieldVariants` in
`src/components/ui/controlSizes.ts`. Both use `--input` and `--input-hover`
for outline borders. An editable input shows `--input-focus` while editing.
A select shows a `--ring` outline on keyboard focus. Pass `aria-invalid`
to preserve the `--input-invalid` border through hover and focus.

## Responsive layout

Start with a single column and add space as the viewport grows, for example
`grid gap-4 phone:grid-cols-2 lg:grid-cols-3`. Mint adds `xs` (23.75rem) and
`phone` (36rem) below Tailwind's existing `sm` (40rem). The remaining sizes are
`md`, `lg`, `xl` and `2xl`. All thresholds live in `src/styles.css`.

For reusable layouts, use `@container` on a parent and container variants such
as `@md:flex-row` on its children. Use `pointer-coarse:` for touch targets.
When behavior depends on viewport width, `useBreakpoint('md')` from
`#/lib/useBreakpoint` returns true at and above the Tailwind threshold.
Server rendering and initial hydration use false.

## Compact regions and typography

Buttons, inputs and select triggers share 28, 32 and 36px minimum heights for
`sm`, `default` and `lg` at a 16px root. Compact density reduces these to 24, 28
and 32px on fine pointers. Text can wrap and increase the control height.

Use a local density scope for toolbars or data-heavy panels. It renders one
`div`, accepts layout classes and passes density through Mint portals. The
default density stays in effect on touch screens with a coarse primary pointer.

```tsx
import { Button } from '#/components/ui/button'
import { Density } from '#/components/ui/density'
import { typography } from '#/components/ui/typography'
import { cn } from '#/lib/utils'

;<Density value="compact" className="flex flex-wrap items-center gap-2">
  <h2 className={cn(typography.subtitle, 'text-foreground')}>Projects</h2>
  <Button>New project</Button>
</Density>
```

Use `value="default"` inside a compact scope to restore regular controls.

Typography roles pair size with line height in rem. Choose the HTML heading
level from the document structure. Use `cn` to add color or alignment.

| Role          | Size / line height at 16px root | Weight |
| ------------- | ------------------------------- | ------ |
| `heading`     | 24 / 28                         | 600    |
| `title`       | 18 / 26                         | 600    |
| `subtitle`    | 16 / 24                         | 600    |
| `body`        | 16 / 24                         | 400    |
| `description` | 14 / 20                         | 400    |
| `label`       | 14 / 20                         | 500    |
| `caption`     | 12 / 18                         | 400    |
| `code`        | 13 / 20                         | 400    |

Keep normal letter spacing for mixed scripts. Set `lang` on the page or
passage so the browser can apply language-specific line breaks. Density
changes control padding and minimum heights independently of text size.
Buttons, select triggers and default sans-serif inputs use 14 / 20 at all
three sizes. On coarse pointers, `Input` uses 16 / 20.

For RTL, set `dir="rtl"` on the document and wrap the app in
`<DirectionProvider direction="rtl">` from `@base-ui/react/direction-provider`
so keyboard navigation and swipe gestures follow the layout. Portals inherit
the density of their React owner. Global notifications use the density around
`Toaster`, independent of the button that called `toast()`.

## Toolbars

Use `Toolbar` with an accessible name for related commands. Tab enters the
group once. Arrow keys move between buttons without activating them. A narrow
toolbar reduces horizontal padding and wraps commands in their original order.

```tsx
import { Toolbar, ToolbarButton, ToolbarSeparator } from '#/components/ui/toolbar'

;<Toolbar aria-label="Alignment">
  <ToolbarButton onClick={alignLeft}>Align left</ToolbarButton>
  <ToolbarButton onClick={center}>Center</ToolbarButton>
  <ToolbarSeparator />
  <ToolbarButton onClick={distribute}>Distribute</ToolbarButton>
</Toolbar>
```
