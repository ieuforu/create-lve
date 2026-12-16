# create-lve

[![CI](https://github.com/ieuforu/create-lve/actions/workflows/ci.yml/badge.svg)](https://github.com/ieuforu/create-lve/actions/workflows/ci.yml)

THE ULTRA-FAST FRONTEND STACK

```bash
pnpm create lve
```

## Options

| Template                  | Description                                           |
| ------------------------- | ----------------------------------------------------- |
| React (Rsbuild) (default) | Rsbuild 2 + React Router (Data Mode) + Query + Rstest |
| React (Vite)              | Vite 8 + TanStack Router + React Query + Vitest       |
| Vue 3                     | Vite 8 + Vue Router + Pinia + Reka UI                 |
| Solid 2                   | Vite 8 + Solid Router + ui-sdk                        |

All templates use **Tailwind CSS v4**, **TypeScript**, and **Oxfmt + Oxlint**.

## Requirements

- Node.js `^22.18.0` or `>=24.12.0`
- The installer on `PATH`: pnpm by default, or Bun when creating a Solid project with Bun. Use `--no-install` to generate files only.

## Quick Start

```bash
# Interactive mode
pnpm create lve

# Use this directory, then choose a template
pnpm create lve my-app

# React (Rsbuild) defaults (non-empty directories still require confirmation)
pnpm create lve my-app --yes

# Choose a template directly
pnpm create lve my-app --template react
pnpm create lve my-app --template vue

# Start with the Forma Studio Solid component gallery
pnpm create lve my-app --template solid

# Use Bun for a Solid project
bun create lve my-app --template solid

# Generate files and install dependencies later
pnpm create lve my-app --template react --no-install

# Keep the generated project inside the current Git repository
pnpm create lve apps/web --template react --no-git

# Help and version
pnpm create lve --help
pnpm create lve --version
```

Use `.` as the project directory to scaffold into the current directory. Existing
non-empty directories always require confirmation; declining or cancelling exits
without changing their contents. In non-interactive terminals, provide a directory
and `--template`, or use `--yes`. `--default` remains available as a compatibility
alias. Existing non-empty directories are never cleared without an interactive
confirmation.

Creation shows separate progress for files and installation. Generated projects
initialize Git unless `--no-git` is passed or the target is already inside a Git
repository. If a command fails, the project is kept and the CLI prints the command
output and a copyable command to continue manually.

## What's Inside

- React 19 / Vue 3 / Solid 2
- Tailwind CSS v4
- TypeScript
- Vite 8 and Rsbuild 2 (Rspack 2.3 + SWC Next)
- TanStack Router or React Router (Data Mode) + TanStack Query in the React templates
- React Compiler (React templates)
- oxfmt + oxlint
- Vitest and Rstest
- pnpm, with Bun also supported for Solid

## Current project summary

On 2026-12-16, `react-rsbuild` became the default CLI template and unified its styling layer back on Tailwind CSS v4 with Mint `light-dark()` semantic tokens, `cva`, `cn`, and `ds/no-restyle` (removing `@rsbuild/plugin-typed-css-modules`, hash-only CSS Modules, and `ds/tailwind-layout-only`, while keeping the three motion-only `*.module.css` files shared with `template-react` via [scripts/catalog.json](scripts/catalog.json)). [rsbuild.config.ts](template-react-rsbuild/rsbuild.config.ts) now wires `public/favicon.png`, `pnpm build` runs `pnpm typecheck && rsbuild build` again, and [http.ts](template-react-rsbuild/src/lib/http.ts) returns `Promise<T>` (`T = void` default for write helpers) with unified 2xx text/JSON parsing.

On 2026-12-16 (later the same day), the `react-rsbuild` template fixed several React Router v8 and Rsbuild issues found in a pitfalls review: a root `HydrateFallback` removes the "No `HydrateFallback` element provided" console warning and the blank first paint, `RouterProvider` now comes from `react-router/dom`, routes live in a data-only [routes.ts](template-react-rsbuild/src/app/routes.ts) with router tests (home, 404, and error retry), the error page can retry and hides error details in production, `import.meta.env` is strictly typed, `/api` is proxied in development, `<html lang>` is set, and the README documents SPA deployment and sub-path `basename`. [AGENTS.md](template-react-rsbuild/AGENTS.md) now shows the lazy-route loader pattern with TanStack Query.

On 2026-12-16, the `react-rsbuild` template became a minimal starter. Its 14 Base UI primitives and pages now style appearance with typed CSS Modules in `@layer components` (hash-only class names in production), and Tailwind is limited to layout by the new `ds/tailwind-layout-only` Oxlint rule ([AGENTS.md](template-react-rsbuild/AGENTS.md)). The `/mint` showcase, the unused external store, and the Mint-only theme helpers were removed, and the home page was replaced with a small example of the conventions ([HomePage.tsx](template-react-rsbuild/src/features/home/HomePage.tsx)). `cva` and `cn` were replaced by a 23-line `cx` helper. The Vite `react` template is unchanged and keeps its `/mint` showcase.

On 2026-12-11, `create-lve` added the `react-rsbuild` template (`template-react-rsbuild`) built on Rsbuild 2 (Rspack 2.3 + SWC Next + React Compiler) with React Router Data Mode, TanStack Query, 14 owned `@base-ui/react` primitives styled with Mint `light-dark()` semantic tokens in [src/styles.css](template-react-rsbuild/src/styles.css), the `ds/no-restyle` Oxlint plugin ([oxlint-ds-plugin.mjs](template-react-rsbuild/oxlint-ds-plugin.mjs)), an interactive `/mint` design system showcase, and Rstest + `happy-dom` unit and component tests. The Vite `react` template (`template-react`) also removed its vendored `shadcn` CLI config and stylesheet (`components.json` and `src/styles/shadcn.css`) and now shares the same owned Mint `light-dark()` design system in [src/styles.css](template-react/src/styles.css), 14 `@base-ui/react` primitives, interactive `/mint` showcase, and `ds/no-restyle` Oxlint guardrail ([oxlint-ds-plugin.mjs](template-react/oxlint-ds-plugin.mjs)).

On 2026-12-03, the Solid template reorganized into a three-layer structure (`src/routes`, `src/features`, and `src/ui`), unified all components under [src/ui/index.ts](template-solid/src/ui/index.ts), added `Combobox`, `SegmentedControl`, `Drawer`, `AlertDialog`, and a persistent light/dark theme toggle, and expanded the suite to 14 component tests.

The [v0.9.0 release](https://github.com/ieuforu/create-lve/releases/tag/v0.9.0) expands the Solid starter with a searchable gallery of 20 examples, four layout samples, a print portfolio, and a studio dashboard. The [design system](template-solid/src/ui/index.ts) exports responsive navigation, form controls, menus, dialogs, and notifications. The portfolio and dashboard share a browser-local studio profile. On 2026-11-27 the Bun project passed its production build and nine tests. Desktop and mobile Chrome checks on the production preview covered navigation, filters, validation, and saved profile changes.

On 2026-11-27, the Vue template raised its `vue-tsc` minimum to 3.3.14. A fresh install resolved both `vue-tsc` and `@vue/language-core` to 3.3.14 and passed type checking, the production build, the unit test and three Chromium tests. Both packages include the fix for [CVE-2026-135398](https://github.com/vuejs/language-tools/security/advisories/GHSA-vgrw-xjpj-wh8r).

The Solid template now uses the React template’s pinned `tsrs` and TypeScript 7.1 beta versions for type checking. On 2026-11-27, generated Solid projects passed checks and production builds with pnpm on Node 22.18.0 and 26.13.1 and with Bun 1.4.5. An invalid Solid JSX prop produced a type error and stopped the build before Vite ran.

The [v0.8.1 release](https://github.com/ieuforu/create-lve/releases/tag/v0.8.1) sets the Vite dependency to `^8.4.0` in the React, Vue and Solid templates. On 2026-11-27, all three built and passed their checks with Vite 8.4.0 on Node 26.13.1. React and Vue also passed their Chromium end-to-end tests. The Solid template passed its checks and production build with Bun 1.4.5 as well.

The [v0.8.0 release](https://github.com/ieuforu/create-lve/releases/tag/v0.8.0) adds the Forma Studio Solid template with Bun support. Generated projects include six interactive examples, search, categories and browser-local bookmarks. See [the Solid template](template-solid/README.md) for its commands and structure.

Verified against the 0.7.3 CLI baseline (`c9a1fcc`) using a local npm tarball. The Solid project passed installation, type checking, lint, four component tests and production builds on Node 22.18.0 and 26.13.1. Chrome checks covered the generated gallery, keyboard interactions, filters, persistent bookmarks and responsive layouts.

Bun 1.4.5 and pnpm 12.4.2 each generated a Solid project with its own lockfile and passed checks and production builds. The Bun build was also served from `dist/client/` using a plain static HTTP server and verified in Chrome.

## License

[MIT](./LICENSE)
