# React + Rsbuild Starter

A minimal, long-term maintainable React SPA starter built on the Rstack + Oxc toolchain.

## Stack

- **Build & Compiler**: Rsbuild 2 (Rspack 2.3 + SWC Next + native React Compiler), TypeScript 7
- **UI & Styling**: React 19, Base UI (`@base-ui/react`), Tailwind CSS v4, CSS Modules, `cn`, `cva`
- **Routing & Data**: React Router (Data Mode, SPA only), TanStack Query, native `fetch` wrapper
- **Quality & Tests**: Oxfmt (with Tailwind class sorting), Oxlint (with layer boundaries), Rstest

## Project Structure

Dependency flow is strictly one-way (`app -> features -> components/ui + lib`) and enforced by Oxlint:

```text
src/
├── app/              # Providers, RootLayout, and Data Mode router
├── features/         # Self-contained product features (no cross-feature imports)
├── components/ui/    # Reusable UI primitives (Base UI + cva + cn)
├── lib/              # Infrastructure (native fetch http, queryClient, utils, store)
├── styles.css        # Tailwind v4, semantic light-dark() tokens, and @layer base
└── index.tsx         # Application entry point
```

Use `#/*` for cross-module imports and relative paths within the same feature.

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
| `pnpm test`       | Run Rstest unit tests (reusing `rsbuild.config.ts`)        |
| `pnpm test:watch` | Run Rstest in watch mode                                   |
| `pnpm check`      | Run `fmt:check`, `lint`, `typecheck`, and `test`           |

## Environment Variables

Only variables prefixed with `PUBLIC_` are exposed to browser code by Rsbuild. See `.env.example` for available variables.
