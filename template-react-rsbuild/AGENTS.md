# AGENTS.md

## Docs

- Rsbuild: https://rsbuild.rs/llms.txt
- Rspack: https://rspack.rs/llms.txt

## Stack

- React 19 (React Compiler enabled natively via `@rsbuild/plugin-react`, `<ViewTransition>` available)
- Rsbuild 2 (Rspack 2.3 + SWC Next) and TypeScript 7
- React Router (Data Mode, SPA only) and TanStack Query
- Base UI (`@base-ui/react`), Tailwind CSS v4, CSS Modules, `cn`, and `cva`
- Rstest (`@rstest/core` + `@rstest/adapter-rsbuild`), Oxlint (with `oxlint-ds-plugin.mjs`), and Oxfmt

## Architecture (One-Way Flow)

```text
app (providers + router) -> features -> domain + components/ui + lib
```

- `src/app`: Application providers (`QueryClientProvider`, `<Toaster />`), root layout (`RootLayout.tsx`), and Data Mode router (`router.ts`). Do not place feature business logic here.
- `src/features/<name>`: Self-contained product features (thin view components, `api.ts`, `queries.ts`, optional `*.module.css` / transition CSS). Features must not import `app` or another feature.
- `src/domain/<name>`: Pure TypeScript domain models, filter parsers/serializers, invariants, and discriminated-union finite state machines. Must stay 100% framework-neutral (zero `react`, `react-dom`, `app`, `features`, or `components` imports — enforced by Oxlint).
- `src/components/ui`: Owned UI primitives built on `@base-ui/react`, `cva`, and `cn` (14 primitives + `ErrorBoundary`). Must not import `app` or `features`.
- `src/lib`: Infrastructure (`http.ts`, `queryClient.ts`, `theme.ts`, `utils.ts`, `store.ts`, `useStore.ts`). Must not import `app`, `features`, or `components`.

## Design System & Styling

- Global stylesheet: `src/styles.css` (`@import 'tailwindcss'`, `@theme inline`, Mint `light-dark()` semantic tokens, `scrollbar-gutter: stable`, `#root { isolation: isolate; }`, and scoped View Transitions + `prefers-reduced-motion`).
- Customize visual appearance (colors, brand accent, radius, shadows, fonts) by editing CSS variables in `src/styles.css`; all primitives consume semantic tokens only.
- `ds/no-restyle` (`oxlint-ds-plugin.mjs`) forbids visual restyle classes (`bg-*`, `border*`, `rounded*`, `shadow*`, `text-*`, `p-*`, etc.) on `#/components/ui` primitives outside `src/components/ui/`. Keep external `className` for layout only, or add a formal `cva` variant inside `src/components/ui/`.
- Prefer direct subpath imports (`#/components/ui/button`, `#/components/ui/toast`) in `src/app` and entry routes so unused primitives stay tree-shaken.
- Use `*.module.css` for component-scoped animations or pseudo-elements, and avoid `@apply`.

## State, Async & Transitions

- Keep components thin: move state transitions, URL filter parsing, and validation rules into pure functions in `src/domain/<name>`.
- TanStack Query owns remote/server state: always forward `({ signal })` into `#/lib/http` for AbortSignal race cancellation, use `placeholderData: keepPreviousData` for search/filter lists, and write optimistic mutations as `cancelQueries` -> snapshot -> optimistic patch -> rollback + `toast.error` -> `invalidateQueries`.
- React Router owns shareable URL state: prefetch non-blockingly in route `loader` via `void queryClient.prefetchQuery(...)` and pair with `shouldRevalidate` when search params update per keystroke so typing remains synchronous and never blocks on fetches.
- React owns local interaction state (use `useReducer` + discriminated unions for multi-phase workflows); use `#/lib/store` (`useSyncExternalStore`) only for global client state that does not belong to URL, Query, or React local state.
- For smooth list/card height transitions, use React 19.3 `<ViewTransition>` + `useDeferredValue` with `:root { view-transition-name: none; }`, keeping interactive inputs and filter toolbars outside `<ViewTransition>` snapshots.
- Use `#/*` across module boundaries and relative imports within the same feature.

## Verification

- `pnpm fmt` / `pnpm fmt:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm check`
- `pnpm build`
