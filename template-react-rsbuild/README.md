# React + Rsbuild Starter

A minimal, long-term maintainable React SPA starter built on the Rstack + Oxc toolchain with an owned Base UI component layer and Mint design tokens.

## Stack

- **Build & Compiler**: Rsbuild 2 (Rspack 2.3 + SWC Next + native React Compiler), TypeScript 7
- **UI & Design System**: React 19, 14 owned Base UI (`@base-ui/react`) primitives styled with Typed CSS Modules (`@layer components`, hash-only class names in production), Mint `light-dark()` semantic tokens, and Tailwind CSS v4 for layout only
- **Routing & Data**: React Router (Data Mode, SPA only), TanStack Query, native `fetch` wrapper
- **Quality & Guardrails**: Oxfmt, Oxlint (layer boundaries + `ds/no-restyle` + `ds/tailwind-layout-only` plugin rules), Rstest (happy-dom + Testing Library)

## Project Structure

Dependency flow is strictly one-way (`app -> features -> domain + components/ui + lib`) and enforced by Oxlint:

```text
src/
├── app/              # Providers (QueryClient, Toaster), RootLayout, data-only routes.ts, and router.ts
├── features/         # Self-contained product features (no cross-feature imports)
├── domain/           # Pure framework-neutral TS models, parsers, and state machines (optional)
├── components/ui/    # 14 owned Base UI primitives + ErrorBoundary (guarded by ds/no-restyle)
├── lib/              # Infrastructure (http, queryClient, theme, utils)
├── styles.css        # Tailwind v4, Mint light-dark() tokens, View Transitions baseline
└── index.tsx         # Application entry point
```

Use `#/*` for cross-module imports and relative paths within the same feature.

## Customizing the Design System

All 14 UI primitives consume semantic tokens from `src/styles.css` (`--background`, `--card`, `--primary`, `--brand`, `--radius`, `--shadow-*`, `--font-*`). Re-theme colors, radius, elevation, or typography in `src/styles.css` without editing component code, or customize component variants directly in `src/components/ui/`.

Styling rule: **Tailwind for layout, CSS Modules for appearance.** Pages use Tailwind only for layout (flex/grid, gap, margin, padding, sizing, responsive) and put color, typography, borders, and motion in a co-located `*.module.css`. `pnpm lint` enforces this with `ds/tailwind-layout-only`.

Start in `src/features/home/HomePage.tsx`: it is a small example of the conventions (Tailwind layout, a co-located `HomePage.module.css`, a `Button`, a toast, and the color-scheme toggle). Replace it with your first feature.

## Getting Started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The dev server runs at [http://localhost:3000](http://localhost:3000) and proxies `/api` to `http://localhost:8080` (change `server.proxy` in `rsbuild.config.ts` to match your backend).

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

Only variables prefixed with `PUBLIC_` are exposed to browser code by Rsbuild. See `.env.example` for available variables, and declare each one in `src/env.d.ts`: `import.meta.env` is strictly typed, so a misspelled variable fails `pnpm typecheck`.

## Deployment

`pnpm build` writes a static site to `dist/`. Because this is a client-side routed SPA, configure your host to serve `index.html` for unknown paths (the dev and preview servers already do this):

- **Nginx**: `try_files $uri $uri/ /index.html;`
- **Netlify**: add `public/_redirects` with `/* /index.html 200`
- **Vercel**: add a rewrite from `/(.*)` to `/index.html` in `vercel.json`
- **GitHub Pages**: copy `dist/index.html` to `dist/404.html` after the build

To serve the app from a sub-path such as `/app/`, set `server.base: '/app'` in `rsbuild.config.ts`. Asset URLs and the router `basename` (via `import.meta.env.BASE_URL`) follow automatically. Keep previously deployed hashed assets available for a while so open tabs can still load lazy route chunks after a redeploy.
