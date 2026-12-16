# React + Rsbuild Starter

A minimal, long-term maintainable React SPA starter built on the Rstack + Oxc toolchain with an owned Mint Design System.

## Stack

- **Build & Compiler**: Rsbuild 2 (Rspack 2.3 + SWC Next + native React Compiler), TypeScript 7
- **UI & Design System**: React 19, 14 owned Base UI (`@base-ui/react`) primitives styled with Typed CSS Modules (`@layer components`, hash-only class names in production), Mint `light-dark()` semantic tokens, and Tailwind CSS v4 for layout only
- **Routing & Data**: React Router (Data Mode, SPA only), TanStack Query, native `fetch` wrapper
- **Quality & Guardrails**: Oxfmt, Oxlint (layer boundaries + `ds/no-restyle` + `ds/tailwind-layout-only` plugin rules), Rstest (happy-dom + Testing Library)

## Project Structure

Dependency flow is strictly one-way (`app -> features -> domain + components/ui + lib`) and enforced by Oxlint:

```text
src/
├── app/              # Providers (QueryClient, Toaster), RootLayout, and Data Mode router
├── features/         # Self-contained product features (no cross-feature imports)
├── domain/           # Pure framework-neutral TS models, parsers, and state machines (optional)
├── components/ui/    # 14 owned Base UI primitives + ErrorBoundary (guarded by ds/no-restyle)
├── lib/              # Infrastructure (http, queryClient, theme, store, useStore, utils)
├── styles.css        # Tailwind v4, Mint light-dark() tokens, View Transitions baseline
└── index.tsx         # Application entry point
```

Use `#/*` for cross-module imports and relative paths within the same feature.

## Customizing the Design System

All 14 UI primitives consume semantic tokens from `src/styles.css` (`--background`, `--card`, `--primary`, `--brand`, `--radius`, `--shadow-*`, `--font-*`). Re-theme colors, radius, elevation, or typography in `src/styles.css` without editing component code, or customize component variants directly in `src/components/ui/`.

Styling rule: **Tailwind for layout, CSS Modules for appearance.** Pages use Tailwind only for layout (flex/grid, gap, margin, padding, sizing, responsive) and put color, typography, borders, and motion in a co-located `*.module.css`. `pnpm lint` enforces this with `ds/tailwind-layout-only`.

Visit `/mint` during development to inspect the live Mint Design System showcase (surface hierarchy, live `createTheme` brand seeds, interactive playground, all 14 Base UI primitives, and the `ds/no-restyle` agent contract). When starting your product, delete `src/features/mint/` and the `/mint` route entry in `src/app/router.ts`.

## Getting Started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The dev server runs at [http://localhost:3000](http://localhost:3000).

## Scripts

| Command           | Description                                                |
| :---------------- | :--------------------------------------------------------- |
| `pnpm dev`        | Start the Rsbuild dev server                               |
| `pnpm build`      | Run TypeScript typecheck and build for production          |
| `pnpm preview`    | Preview the production build locally                       |
| `pnpm fmt`        | Format code and sort imports / Tailwind classes with Oxfmt |
| `pnpm fmt:check`  | Check formatting without modifying files                   |
| `pnpm lint`       | Run Oxlint (warnings fail the check)                       |
| `pnpm typecheck`  | Run TypeScript 7 (`tsc --noEmit`)                          |
| `pnpm test`       | Run Rstest unit and component tests                        |
| `pnpm test:watch` | Run Rstest in watch mode                                   |
| `pnpm check`      | Run `fmt:check`, `lint`, `typecheck`, and `test`           |

## Environment Variables

Only variables prefixed with `PUBLIC_` are exposed to browser code by Rsbuild. See `.env.example` for available variables.
