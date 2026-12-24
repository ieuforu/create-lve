# React Starter

A deliberately small React starter with one architectural path and no demo
application hidden inside it.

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
real. Features do not import one another. When a business model gains a second
feature consumer, promote its framework-neutral rules to `src/domain/<name>`;
`src/lib` remains infrastructure rather than a domain catch-all. Oxlint enforces
the primary dependency boundaries.

The starter does not install a global client-state library by default. Use
TanStack Query for server state, TanStack Router for URL state and React for local
state. Add a store only when the application develops a real cross-feature need.

## Stack

- React 19 and React Compiler
- Vite 8
- TypeScript with `tsrs` for type checking
- TanStack Router and Query
- 14 owned Base UI (`@base-ui/react`) primitives, Mint `light-dark()` semantic tokens, Tailwind CSS v4, `cn`, and `cva`
- Vitest, Testing Library, Oxlint (`ds/no-restyle`), and Oxfmt

## Commands

```bash
pnpm dev
pnpm check
pnpm typecheck
pnpm build
pnpm test:e2e
```

Route generation runs as part of the typecheck, test and build commands. Do not
edit or commit `src/routeTree.gen.ts`.

The minimal starter home page lives in `src/features/home/HomePage.tsx`. The `/`
route only maps the URL to that feature, making it a compact reference for the
intended project structure.

`src/lib/http.ts` provides a typed Ky client for future APIs. TanStack Query owns
retry policy. Ky retries are disabled by default to prevent multiplied attempts.
Copy `.env.example` to `.env.local` to override the public API base URL.

## Adding a feature

Define the query once inside the feature. For example, a project detail page
can share the same cache key across navigation and rendering. Forward the Query
signal so explicit cancellation reaches Ky. Leaving a route does not by itself
cancel a shared `ensureQueryData` request.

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

In the route loader, await `context.queryClient.ensureQueryData(projectQuery(params.id))`.
In the feature, read `useSuspenseQuery(projectQuery(id))`. The HTTP helper requires
a body. Check its shape in the feature when processing untrusted JSON.

Keep independent panels inside `QueryBoundary` from `#/components/QueryBoundary`.
A failed panel can then retry without restarting the whole page.

```tsx
<QueryBoundary
  resetKey={id}
  pending={<p>Loading activity…</p>}
  fallback={({ reset }) => <Button onClick={reset}>Retry activity</Button>}
>
  <ActivityPanel id={id} />
</QueryBoundary>
```

## UI and tooling

`pnpm typecheck` uses `tsrs` against the pinned TypeScript 7.1 baseline. Both
`pnpm check` and `pnpm build` call it.

`src/components/ui` ships 14 owned Base UI primitives driven by Mint
`light-dark()` semantic tokens in `src/styles.css` and guarded by
`ds/no-restyle` (`oxlint-ds-plugin.mjs`), so visual customization happens via
CSS variables in `src/styles.css` or formal `cva` variants in
`src/components/ui` without external CLI wrappers.

## Compact regions and typography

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
Typography roles are plain class strings. Use `heading`, `title`, `subtitle`,
`body`, `description`, `label`, `caption` and `code` on semantic elements.

For RTL, set `dir="rtl"` on the document and wrap the app in
`<DirectionProvider direction="rtl">` from `@base-ui/react/direction-provider`
so keyboard navigation and swipe gestures follow the layout. Portals inherit
the density of their React owner. Global notifications use the density around
`Toaster`, independent of the button that called `toast()`.
