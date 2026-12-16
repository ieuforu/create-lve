# AGENTS.md

## Docs

- Rsbuild: https://rsbuild.rs/llms.txt
- Rspack: https://rspack.rs/llms.txt

## Stack

- React 19 (React Compiler enabled natively via `@rsbuild/plugin-react`, `<ViewTransition>` available)
- Rsbuild 2 (Rspack 2.3 + SWC Next) and TypeScript 7
- React Router (Data Mode, SPA only) and TanStack Query
- Base UI (`@base-ui/react`), CSS Modules (with `@rsbuild/plugin-typed-css-modules` in `@layer components`), and Tailwind CSS v4 (layout utilities)
- Rstest (`@rstest/core` + `@rstest/adapter-rsbuild` + `happy-dom` + `@testing-library/react`), Oxlint (with `oxlint-ds-plugin.mjs`), and Oxfmt

## Core Philosophy

**Model data flow, async races, and business lifecycles before writing UI. Treat React strictly as a thin, boring view projection.**

1. **Never bind business lifecycles to component lifecycles**
   - Component mount/unmount is strictly a view event, never the start or end of a business workflow.
   - Never trap business state, drafts, polling, or background tasks inside component state or `useEffect` mount/unmount hooks.
2. **Single, explicit ownership for every resource**
   - **URL & navigation state** -> **Router** (search params, route `loader`s backed by TanStack Query, `shouldRevalidate`).
   - **Server state, cache, polling & async races** -> **TanStack Query** (canonical `queryKey`, `({ signal })` abort cancellation, `refetchInterval`, optimistic cache rollback).
   - **Client business state & drafts** -> **External Store** (a small store bridged via `useSyncExternalStore`; add `src/lib/store.ts` when a feature first needs one) and pure framework-neutral **Domain** models / finite state machines (`src/domain/<name>`).
   - **Cross-module orchestration** -> Pure TypeScript logic layer (`src/domain` / store actions / query helpers). Never use React components as glue to synchronize modules.
   - **Ephemeral UI-only state** (focus, hover, open/closed, synchronous input echo) -> Local React state.
3. **Keep components thin and "boring"**
   - A component does only two things: read snapshots to render UI primitives, and forward user intents.
   - Derive values during render; never mirror props, URL params, or query results into `useState` + `useEffect`.
   - Reserve `useEffect` strictly for external browser synchronization (DOM APIs, `window` events, `URL.revokeObjectURL`) with `<StrictMode>`-safe idempotent cleanup.

## Architecture (One-Way Flow)

```text
app (providers + router) -> features -> domain + components/ui + lib
```

- `src/app`: Application providers (`QueryClientProvider`, `<Toaster />`), root layout (`RootLayout.tsx`), the data-only route map (`routes.ts`), and the browser router (`router.ts`). Do not place feature business logic here.
- `src/features/<name>`: Self-contained product features (thin view components, `route.tsx` entry with `loader` + page component, `queries.ts` with `queryOptions`, `api.ts`, co-located `*.module.css` for appearance). Start a feature as one file and split only when it grows. Features must not import `app` or another feature.
- `src/domain/<name>`: Pure TypeScript domain models, filter parsers/serializers, invariants, and discriminated-union finite state machines. Must stay 100% framework-neutral (zero `react`, `react-dom`, `app`, `features`, or `components` imports — enforced by Oxlint).
- `src/components/ui`: Owned UI primitives built on `@base-ui/react` and co-located `*.module.css` wrapped in `@layer components` (14 primitives + `ErrorBoundary`). Must not import `app` or `features`.
- `src/lib`: Infrastructure (`http.ts`, `queryClient.ts`, `theme.ts`, `utils.ts`). Must not import `app`, `features`, or `components`.

## Design System & Styling

**One rule: Tailwind is for layout, CSS Modules are for appearance.**

| Where                     | Tailwind                                                                                               | CSS Modules (`*.module.css`, `@layer components`)  |
| ------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `src/components/ui`       | Not used                                                                                               | All appearance, variants via `data-*` attributes   |
| `src/features`, `src/app` | Layout only: display, position, flex/grid, gap, margin, padding, sizing, overflow, responsive variants | Color, typography, borders, radius, shadow, motion |

- Global stylesheet: `src/styles.css` (`@import 'tailwindcss'`, `@theme inline`, Mint `light-dark()` semantic tokens, `scrollbar-gutter: stable`, `#root { isolation: isolate; }`, and scoped View Transitions + `prefers-reduced-motion`).
- Customize visual appearance (colors, brand accent, radius, shadows, fonts) by editing CSS variables in `src/styles.css`; primitives and feature modules consume semantic tokens (`var(--color-*)`, `var(--radius-*)`, `var(--shadow-*)`, `var(--font-*)`) only.
- `ds/tailwind-layout-only` (`oxlint-ds-plugin.mjs`) fails lint on visual Tailwind utilities (`bg-*`, `text-*` color/size, `font-*`, `leading-*`, `tracking-*`, `border*`, `rounded*`, `shadow*`, `ring*`, `outline*`, `transition*`, `uppercase`, `italic`, arbitrary properties, …) in `src/features/**` and `src/app/**`. Add a class to the co-located `*.module.css` instead and combine with `cx()` from `#/lib/utils`.
- `ds/no-restyle` forbids visual restyle classes, CSS Module classes, and inline `style` on `#/components/ui` primitives outside `src/components/ui/`. Keep external `className` for layout only, or add a formal variant inside `src/components/ui/`.
- Prefer direct subpath imports (`#/components/ui/button`, `#/components/ui/toast`) in `src/app` and entry routes so unused primitives stay tree-shaken.
- Wrap every `*.module.css` in `@layer components` so Tailwind layout utilities still apply on top; never use `@apply`. Production builds emit hash-only class names.

## Routing & Data Loading

- `src/app/routes.ts` is a flat, data-only `RouteObject[]` (no router instance) so tests mount it with `createMemoryRouter(routes)`; `src/app/router.ts` creates the browser router with `basename: import.meta.env.BASE_URL`. Import `RouterProvider` from `react-router/dom`, never from `react-router`.
- The landing route is imported eagerly. Add every other feature as a lazy route with the object form so the loader and component chunks load in parallel: `lazy: { loader: async () => (await import('#/features/x/route')).loader, Component: async () => (await import('#/features/x/route')).XPage }`. The root route's `HydrateFallback` covers the first load of a lazy route; keep it.
- Fetch route data in the loader through TanStack Query so navigation and cache share one source of truth:

```ts
// src/features/projects/queries.ts
export const projectQuery = (id: string) =>
  queryOptions({
    queryKey: ['projects', id],
    queryFn: ({ signal }) => apiGet<Project>(`/projects/${id}`, { signal }),
  })

// src/features/projects/route.tsx
export async function loader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(projectQuery(params.id!)) // block only on data the page needs
  return null
}
export function ProjectPage() {
  const { id } = useParams()
  const { data } = useSuspenseQuery(projectQuery(id!))
  // ...
}
```

- Use `void queryClient.prefetchQuery(...)` instead of `await ensureQueryData` for data the page can render without, and add `shouldRevalidate` when search params change per keystroke so typing stays synchronous.
- Route errors render `RouteErrorFallback` (retry resets TanStack Query error boundaries and revalidates); error details are shown only in development. React Router's view-transition APIs are deprecated in v8.5; use React's `<ViewTransition>` instead.

## State, Async & Transitions

- Never fetch business or remote data inside `useEffect`, and never create a fresh Promise inside render for `use(promise)` (Suspense/`use()` has no built-in cache and will infinite-loop; use TanStack Query or pass a stable cached/loader Promise). Keep one canonical `queryKey` per remote resource, forward `({ signal })` into `#/lib/http`, use `placeholderData: keepPreviousData` for search/filter lists, use `refetchInterval` instead of manual `setInterval`, and implement optimistic mutations as `cancelQueries` -> snapshot -> optimistic patch -> rollback + `toast.error` -> `invalidateQueries`.
- `import.meta.env` is strict: declare every `PUBLIC_*` variable in `src/env.d.ts` before using it.
- For `useSyncExternalStore` stores, ensure `getSnapshot` returns a referentially stable value when unchanged (never `JSON.parse` inline) and define read freshness when no subscribers are mounted. Never put heavy synchronous JS inside a `startTransition` callback (the callback itself runs synchronously).
- Wrap independent failure-prone subtrees in local `<ErrorBoundary resetKey={...}>` from `#/components/ui/ErrorBoundary` rather than relying solely on the root fallback.
- Keep render pure and optimize the dominant cost (React render vs browser Style/Layout/Paint): prefer moving state down, `children` composition, and React Compiler over premature manual `memo`/`useMemo`/`useCallback`.
- For smooth list/card height transitions, use React 19.3 `<ViewTransition>` + `useDeferredValue` with `:root { view-transition-name: none; }`, keeping interactive inputs and filter toolbars outside `<ViewTransition>` snapshots.
- Use `#/*` across module boundaries and relative imports within the same feature.

## Verification

- `pnpm fmt` / `pnpm fmt:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm check`
- `pnpm build`
