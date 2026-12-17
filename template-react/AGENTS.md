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

## State hierarchy

1. TanStack Query owns remote/server state.
2. TanStack Router owns shareable URL state.
3. React owns local interaction state.
4. Use a small store only when a concrete client-state requirement cannot fit the
   first three owners.

Build stores with `createStore` from `#/lib/store` and read them in React with
`useStore` from `#/lib/useStore`. Keep a store in the feature that owns it, or in
`src/domain/<name>` when a second feature needs it. Do not add Zustand, Jotai or
another store library unless a project has a concrete need these helpers cannot
meet, and record that reason in the change that adds it.

Selectors must return primitives or existing references. Update state immutably;
`setState` skips subscribers when the next state is the same reference.

## Runtime invariants

### Remote data and route loaders

- Never fetch business or remote data inside `useEffect`. Model remote reads as
  reusable `queryOptions` / `infiniteQueryOptions` that forward `({ signal })`
  into `#/lib/http` (for example `apiGet('/items', { signal })`) and consume
  them with TanStack Query (`useQuery`, `useSuspenseQuery`, `useInfiniteQuery`).
  HTTP helpers intentionally return `Promise<T | undefined>` to preserve HTTP
  204 / empty-body semantics; because TanStack Query rejects `undefined` query
  data, narrow or validate the payload (or throw on unexpected empty bodies)
  inside `queryFn`.
- Start URL-known requests early in route `loader` via
  `context.queryClient.prefetchQuery` or `ensureQueryData` instead of waiting
  for child components to mount in a waterfall.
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
