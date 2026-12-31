# Project Architecture

## Stack

- React 19 with React Compiler
- Vite 8, TypeScript and `tsrs`
- TanStack Router and TanStack Query
- Base UI (`@base-ui/react`), Tailwind CSS v4, `cn`, and `cva`
- Vitest, Testing Library, Oxlint (with `oxlint-ds-plugin.mjs`), and Oxfmt

## Bundled Skills & Docs

Before making non-trivial routing, data-loading, or build/UI changes, consult the version-matched official skills bundled inside `node_modules` (available after `pnpm install`) and the official docs:

- TanStack Router (React bindings): `node_modules/@tanstack/react-router/skills/react-router/SKILL.md`
- TanStack Router + TanStack Query integration: `node_modules/@tanstack/react-router/skills/compositions/router-query/SKILL.md`
- TanStack Router Vite plugin & code splitting: `node_modules/@tanstack/router-plugin/skills/router-plugin/SKILL.md`
- TanStack Router core topics (`search-params`, `data-loading`, `code-splitting`, `auth-and-guards`, `type-safety`, `not-found-and-errors`): `node_modules/.pnpm/@tanstack+router-core@*/node_modules/@tanstack/router-core/skills/router-core/`
- Vite 8: https://vite.dev/llms.txt
- Vitest: https://vitest.dev/llms.txt
- Base UI: https://base-ui.com/llms.txt

## Core Philosophy

**Model data flow, async races, and business lifecycles before writing UI. Treat React strictly as a thin, boring view projection.**

1. **Never bind business lifecycles to component lifecycles**
   - Component mount/unmount is strictly a view event, never the start or end of a business workflow.
   - Never trap business state, drafts, polling, or background tasks inside component state or `useEffect` mount/unmount hooks.
2. **Single, explicit ownership for every resource**
   - **URL & navigation state** -> **TanStack Router** (search schemas, route loaders, guards).
   - **Server state, cache, polling & async races** -> **TanStack Query** (canonical `queryKey`, `({ signal })` abort cancellation, `refetchInterval`, optimistic cache rollback).
   - **Client business state & drafts** -> **External Store** (`#/lib/store` bridged via `useSyncExternalStore`) and pure framework-neutral **Domain** models / finite state machines (`src/domain/<name>`).
   - **Cross-module orchestration** -> Pure TypeScript logic layer (`src/domain` / store actions / query helpers). Never use React components as glue to synchronize modules.
   - **Ephemeral UI-only state** (focus, hover, open/closed, synchronous input echo) -> Local React state.
3. **Keep components thin and "boring"**
   - A component does only two things: read snapshots to render UI primitives, and forward user intents.
   - Derive values during render; never mirror props, URL params, or query results into `useState` + `useEffect`.
   - Reserve `useEffect` strictly for external browser synchronization (DOM APIs, `window` events, `URL.revokeObjectURL`) with `<StrictMode>`-safe idempotent cleanup.

## One-way flow

Keep application code moving in one direction:

```text
request → route → feature → ui + query
```

### `src/routes`

Routes are flat integration maps. A route may define its path, search schema,
loader, guard and feature entry component. It must not own page markup, domain
components, business state or API details.

### `src/features/<feature>`

A feature owns its page, feature-only components, queries, mutations, types and
styles. Start with one file and split it only after the feature has real internal
boundaries. Features may import shared UI and library code; shared code must not
import a feature.

When a feature becomes complex, split only the boundaries it actually has, such
as `components`, `queries`, `mutations`, `schema` or `types`. Do not pre-create
these folders. Keep imports within the same feature relative so the linter can
distinguish them from cross-feature dependencies.

Features must not import another feature. When a business model is needed by a
second feature, promote that model and its framework-neutral rules to
`src/domain/<name>` (or `src/entities/<name>` if the application consistently
uses that vocabulary). Do not put shared business rules in `src/lib`.

### `src/components/ui`

This directory contains reusable visual or interactive primitives only. Use Base
UI for accessible interactive behavior. Do not move feature-specific components
here merely because they are rendered more than once inside one feature.

### `src/app` and `src/lib`

`src/app` composes application-wide providers and the router. `src/lib` contains
shared infrastructure, keeping framework-neutral core modules (`http.ts`,
`store.ts`, `theme.ts`) separate from thin React adapters (`useStore.ts`,
`queryClient.ts`). Neither directory owns product UI.

## Data loading and recovery

- Define one feature-owned `queryOptions` factory per read. Include every input
  that changes the result in the key. Pass Query's `signal` to the HTTP call.
  Keep retries in Query. Avoid duplicating server data in a store or loader result.
- For required content, use `await queryClient.query({ ...options, staleTime: 'static' })`
  in the route loader to reuse cached data. Use `await queryClient.query(options)`
  when navigation must wait for stale data to refresh. Read the original
  options via `useSuspenseQuery` in the feature.
- Use `apiGetRequired` for reads that require JSON. It rejects an empty body.
  Explicit JSON null is valid. Validate untrusted payloads in the feature before
  caching. A generic type argument alone does not check the response at runtime.
  For optional resources map absence explicitly to null, and for empty writes
  keep the original HTTP helpers. Never return undefined from a query function.
- Load independent regions under `#/components/QueryBoundary`. Supply a pending
  view and a fallback that invokes its reset callback. Use a stable resource ID
  as resetKey when switching records. Keep form and mutation errors near the action.
- Keep shared React adapters in `src/components` independent of product code.
  Keep query and routing dependencies out of visual primitives in `src/components/ui`.

## State hierarchy

1. TanStack Query owns remote/server state.
2. TanStack Router owns shareable URL state.
3. React owns local interaction state.
4. Use a small feature store for client state with a lifetime independent of
   components, even within a single feature (for example, drafts or active tasks).

Build stores with `createStore` from `#/lib/store` and read them in React with
`useStore` from `#/lib/useStore`. Keep a store in the feature that owns it, or in
`src/domain/<name>` when a second feature needs it. Do not add Zustand, Jotai or
another store library unless a project has a concrete need these helpers cannot
meet, and record that reason in the change that adds it.

Subscribe where a value is rendered and select only what that view needs.
Selectors must return primitives or existing references. Update immutably and
preserve unchanged row references. `setState` skips subscribers when the next
state is the same reference. For rapid updates, process every business event
in order. You may batch display updates per animation frame. Publish the
final state on completion, cancellation or failure without waiting for a frame.

## Runtime invariants

### Actions and concurrent writes

- Route clicks, form submissions and shortcuts through one action. Reject
  duplicate submissions there while allowing distinct edits. Ignore submit-key
  auto-repeat and Enter used to confirm IME composition.
- Decide which operations survive navigation and which to cancel. Ignore late
  results from cancelled or replaced operations, even if abort fails.
- Choose a write policy per resource. Serialize conflicting writes or reconcile
  out-of-order responses against server state. Client sequence numbers alone
  cannot guarantee server write order. Revalidate uncertain outcomes. Roll back
  only the failed change, preserve newer edits and suppress stale feedback.

### Remote data and route loaders

- Never fetch business or remote data inside `useEffect`. Model remote reads as
  reusable `queryOptions` / `infiniteQueryOptions` that forward `({ signal })`
  into `#/lib/http` (for example `apiGet('/items', { signal })`) and consume
  them with TanStack Query (`useQuery`, `useSuspenseQuery`, `useInfiniteQuery`).
  `apiGetRequired` returns `Promise<T>`. Other HTTP helpers return
  `Promise<T | undefined>` for optional bodies. Handle empty responses
  inside `queryFn` because TanStack Query rejects undefined data.
- Start independent reads before awaiting required data in the route loader.
  Use `void context.queryClient.query(options).catch(noop)` with `noop` from
  `@tanstack/react-query` so a panel failure stays local to its boundary.
- Keep one canonical `queryKey` per remote resource across the app. Invalidate
  or update it through `queryClient`; never mirror version counters in a client
  store just to re-trigger a query.
- Never call `fetch()` inside `use(promise)` during render: Suspense and `use()` carry no cache and will infinite-loop on newly created Promises. Use TanStack Query (`useSuspenseQuery`) or pass a stable Promise created in a route loader, event handler, or external cache.
- Use `refetchInterval` for polling and `refetchOnWindowFocus` for focus sync
  instead of manual `setInterval` or `focus`/`visibilitychange` listeners.
  `queryClient` defaults to `refetchOnWindowFocus: false` globally; opt in per
  query when focus revalidation is needed.

### Effects, derived state and identity

- Compute derived values (including loading flags) during render. Do not mirror
  props or query results in `useState` + `useEffect`.
- Reserve `useEffect` for synchronizing with external browser systems (DOM APIs,
  subscriptions, `AbortController`, `URL.revokeObjectURL`). Cleanup must remain
  idempotent under React `<StrictMode>` (`setup → cleanup → setup`).
- Do not pair an urgent local `setState` remount `key` with an async router
  `navigate()` assuming the URL prop updates in the same frame. Never put query
  timestamps (`dataUpdatedAt`) in a component `key`.
- Give each scroll region one restoration owner. Keep Router restoration per
  history entry on ordinary pages, including repeat visits to the same URL.
  When a list restores a visible item by ID and offset, prevent competing
  router or browser adjustments in that region.

### Failure ownership and React Compiler

- Treat the root `errorComponent` as a last-resort fallback. Wrap independent
  complex or third-party subtrees (rich editors, charts, streaming panes) in
  `<ErrorBoundary resetKey={...}>` from `#/components/ui/ErrorBoundary` so the
  navigation shell remains usable.
- For `useSyncExternalStore` / `#/lib/store`, `getSnapshot` must return a referentially stable value when unchanged (never `JSON.parse` inline) and define read freshness when subscriber count drops to zero. Never put heavy synchronous JS inside a `startTransition` callback (only state updates inside it are deferred).
- Keep render pure: never mutate props, state, or refs during render. Optimize the dominant cost (React render vs browser Style/Layout/Paint), preferring moving state down, `children` composition, and React Compiler over premature manual `memo`/`useMemo`/`useCallback`.

## Styling

- Default to Tailwind CSS v4 utilities, semantic theme tokens (`bg-background`,
  `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, etc.),
  and primitives from `#/components/ui`.
- `src/styles.css` defines the Mint `light-dark()` semantic tokens consumed by
  all owned primitives, and `ds/no-restyle` (`oxlint-ds-plugin.mjs`) forbids
  visual restyle classes on `#/components/ui` primitives outside
  `src/components/ui/` (keep external `className` for layout only, or add a
  formal `cva` variant inside `src/components/ui/`).
- Reserve standalone feature `.css` files for bespoke art direction or complex
  CSS rules that do not fit utilities cleanly.

### Mint design system

- The document follows the system unless `setTheme` from `#/lib/theme` sets an
  override. Use `ThemeScope` from `#/components/ui/theme-scope` for local light or
  dark regions with portals. Forward `usePortalScope()` to new Mint portals so
  both theme and density cross the DOM boundary.
- Start with a neutral `bg-background` canvas, `bg-card` for content and
  `bg-muted` for grouped surfaces. Prefer alignment and whitespace to extra boxes.
  Use one hairline per edge. Reserve `shadow-overlay` for floating surfaces.
- Use high-contrast ink for the primary action and active segmented tab. Use
  blue `brand` for keyboard focus, `brand-soft` with `brand-text` for pressed
  chips, and `success` or `destructive` for outcomes. Pair status colors with
  text or an icon. Keep both schemes in the same semantic tokens.
- Use the system sans stack, 14–16px body text, 16–18px semibold component
  titles and 12–14px secondary text. Use monospace for code and identifiers.
  Keep editable fields at least 16px on coarse pointers.
- Compose text roles from `#/components/ui/typography` with `cn`. Keep heading
  levels, alignment and color in the consuming markup. Use the existing display
  treatment for the starter hero.
- Build mobile-first. Use viewport variants for page layout, container queries
  for reusable regions and pointer queries for touch. Mint adds `xs` and
  `phone` below Tailwind's `sm`. Reserve `useBreakpoint` from `#/lib/useBreakpoint`
  for behavior that depends on viewport width. It reads `--breakpoint-*` from
  `src/styles.css`.
- Wrap dense toolbars in `<Density value="compact">` from `#/components/ui/density`.
  On fine pointers this reduces control minimum heights to 24/28/32px and
  button padding to 9/12/12px. Use `items-center` for mixed-size flex rows.
  Nested `value="default"` restores normal sizing. Use the wrapper for portal
  inheritance. Global notifications follow the Toaster's scope.
- Reuse Tailwind's type scale. For intermediate steps use
  `text-(length:--text-compact)` (13px) or `text-(length:--text-body)` (15px).
  The length hint keeps `cn` from merging a font size with a text color.
- Use the default transition duration for controls and backdrops. For popups,
  dialogs, indicators and toasts use the matching `--duration-*` variables in
  `src/styles.css`. Use `--ease-emphasized` for movement. Keep tooltip delays
  and notification lifetimes separate from transition durations.
- Use whole Tailwind steps for padding, gaps and offsets. One step is 0.25rem
  (4px at the default root size). Use 4–8px inside groups, 12–16px between
  related elements and 20–24px between sections. Reserve 2px half-steps for
  fine details such as badge padding and switch tracks. Size icons and type
  independently.
- Use `IconButton` from the button module for square actions. Provide a meaningful
  `aria-label`. A tooltip adds context. Link extra help using `aria-describedby`
  and a matching content ID. Never depend on hover for the control's name.
- Use `Button loading` to block repeat activation while an action is pending.
  Keep the label stable. For controls that accept further edits, show progress
  separately. Disabled actions use `--opacity-disabled`. Fields retain readable values.
- Keep nested portals at `--layer-overlay` in opening order. Notifications use
  `--layer-toast`. Pass collision options via `positionerProps`. Preserve the
  primitive's focus management and check Escape returns to the correct opener.
- Share `src/components/ui/controlSizes.ts` across Button, Input and SelectTrigger.
  At default density, `sm`, `default` and `lg` have minimum heights of 28/32/36px.
  Pill buttons use 13/16/16px horizontal padding and a 4/6/6px icon gap. Select aligns
  its label to the same inset. Input text starts at 10/12/12px including the border.
  Horizontal segmented tabs include the track padding in their height.
  Allow wrapped labels and larger text to expand controls.
- Use `rounded-sm` through `rounded-2xl` for 4/8/12/16/20px corners. Use
  `rounded-full` for pills, circles, segmented tabs and primary actions.
  Select triggers are pills. Inputs use 8px corners.
- For [concentric corners](https://developer.apple.com/documentation/swiftui/edge/corner/style/concentric)
  on closely nested surfaces with equal insets, use
  `inner radius = max(0, outer radius − inset)`. Include layout borders in
  the inset. An inset ring adds no layout width. Menu and Select use
  12px outside, 6px padding and 6px items. Independent controls keep their own radii.
- Use a standalone `Card` by default. To group content with metadata or an
  action below it, place a `Card` and a sibling `CardFrameFooter` inside
  `CardFrame` (20px outer radius, 8px inset, 12px inner radius).
  `CardFooter` remains inside the card.
- Preserve Base UI focus management and keyboard behavior. Give icon controls
  accessible names and small targets clickable labels. Keep focus visible and
  respect reduced motion. Check both schemes, long labels, disabled and invalid
  states, keyboard navigation and narrow touch layouts in a browser.

## Imports

- Use `#/*` imports across module boundaries.
- Import UI primitives directly by file (for example `#/components/ui/button`)
  rather than through a barrel file. Route splitting relies on
  `autoCodeSplitting` without preset manual vendor chunks; add manual chunk
  grouping only when bundle measurements justify it.
- Avoid deep relative imports between features.
- A route imports its feature entry; a feature never imports a route.
- Oxlint enforces the main route, feature, UI and infrastructure boundaries.

## Verification

- `pnpm fmt` formats the project.
- `pnpm lint` runs Oxlint with warnings treated as failures.
- `pnpm typecheck` generates routes and checks types with `tsrs`.
- `pnpm test` runs unit tests.
- `pnpm check` runs the complete local verification set.
- `pnpm test:e2e` runs the production Playwright checks.

Do not edit `src/routeTree.gen.ts`; it is generated and ignored.
