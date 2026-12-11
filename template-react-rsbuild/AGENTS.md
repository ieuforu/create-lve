# AGENTS.md

## Docs

- Rsbuild: https://rsbuild.rs/llms.txt
- Rspack: https://rspack.rs/llms.txt

## Stack

- React 19 (React Compiler enabled natively via `@rsbuild/plugin-react`)
- Rsbuild 2 (Rspack 2.3 + SWC Next) and TypeScript 7
- React Router (Data Mode, SPA only) and TanStack Query
- Base UI (`@base-ui/react`), Tailwind CSS v4, CSS Modules, `cn`, and `cva`
- Rstest (`@rstest/core` + `@rstest/adapter-rsbuild`), Oxlint, and Oxfmt

## Architecture (One-Way Flow)

```text
app (providers + router) -> features -> components/ui + lib
```

- `src/app`: Application providers (`QueryClientProvider`), root layout (`RootLayout.tsx`), and Data Mode router (`router.ts`). Do not place feature business logic here.
- `src/features/<name>`: Self-contained product features (page, feature-only components, `queryOptions`, types, and optional `*.module.css`). Features must not import `app` or another feature. When a second feature needs shared framework-neutral business logic, promote it to `src/domain/<name>`.
- `src/components/ui`: Reusable unstyled/styled UI primitives built on `@base-ui/react`, `cva`, and `cn`. Must not import `app` or `features`.
- `src/lib`: Infrastructure (`http.ts`, `queryClient.ts`, `utils.ts`, `store.ts`). Must not import `app`, `features`, or `components`.

## Styling

- Global stylesheet: `src/styles.css` (`@import 'tailwindcss'`, `@theme inline`, semantic CSS variables, and `@layer base` including `#root { isolation: isolate; }` for Base UI portals).
- Default to Tailwind CSS v4 utilities + semantic tokens (`bg-background`, `text-foreground`, etc.).
- Use `*.module.css` as an escape hatch for complex animations, pseudo-elements, or bespoke styles that do not fit utilities cleanly. Avoid `@apply` across component stylesheets.

## State & Data

- TanStack Query owns remote/server state; forward `({ signal })` into `#/lib/http`.
- React Router owns shareable URL state; prefetch URL-known data in route `loader` via `queryClient.ensureQueryData` / `prefetchQuery`.
- React owns local interaction state; use `#/lib/store` (`useSyncExternalStore`) only when a concrete global client-state need cannot fit the first three owners.
- Use `#/*` across module boundaries and relative imports within the same feature.

## Verification

- `pnpm fmt` / `pnpm fmt:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm check`
- `pnpm build`
