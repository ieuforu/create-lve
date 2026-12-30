# create-lve

[![CI](https://github.com/ieuforu/create-lve/actions/workflows/ci.yml/badge.svg)](https://github.com/ieuforu/create-lve/actions/workflows/ci.yml)

THE ULTRA-FAST FRONTEND STACK

```bash
pnpm create lve
```

## Requirements

- Node.js `^22.18.0` or `>=24.12.0`
- `pnpm` on `PATH` (or use `--no-install` to generate files only)

## Quick Start

```bash
# Interactive mode (prompts for project directory)
pnpm create lve

# Create a project directly in my-app
pnpm create lve my-app

# Use default directory (react-app); non-empty directories still require confirmation
pnpm create lve --yes

# Generate files and install dependencies later
pnpm create lve my-app --no-install

# Keep the generated project inside the current Git repository
pnpm create lve apps/web --no-git

# Help and version
pnpm create lve --help
pnpm create lve --version
```

Use `.` as the project directory to scaffold into the current directory. Existing
non-empty directories always require confirmation; declining or cancelling exits
without changing their contents. In non-interactive terminals, provide a directory
or use `--yes`. `--default` remains available as a compatibility alias. Existing
non-empty directories are never cleared without an interactive confirmation.

Creation shows separate progress for files and installation. Generated projects
initialize Git unless `--no-git` is passed or the target is already inside a Git
repository. If a command fails, the project is kept and the CLI prints the command
output and a copyable command to continue manually.

## What's Inside

- React 19 with React Compiler
- Vite 8
- TanStack Router + TanStack Query
- Base UI (`@base-ui/react`) + Tailwind CSS v4
- TypeScript
- Oxfmt + Oxlint
- Vitest + Playwright
- pnpm

## Template regression checks

Run [the optional behavior comparison](test/parity/README.md) with
`pnpm test:parity` to check Mint against OpenAI Apps SDK UI in Chromium and WebKit.
The reference package and fixtures stay out of generated projects.

Run `pnpm check` and `pnpm test:contracts` from this repository. The latter uses
the local template lockfile, cached packages and Chromium. For initial setup,
run `pnpm --dir template-react install` and
`pnpm --dir template-react exec playwright install chromium`.

The offline check generates a temporary project, builds and checks the untouched
starter, then reports total compressed JS and CSS across all chunks. It adds the
[contract fixtures](test/contracts) only to that temporary project and exercises
the production build with Playwright. The CI browser job runs the same fixtures
after a fresh install. Keep port 4173 free for the preview.

When a product uncovers a shared failure, first reproduce it in a focused unit
test or contract fixture. Fix the smallest shared layer and rerun both checks.
Keep product policies and optional packages in the consuming app until another
project needs the same behavior.

## Current project summary

The React starter includes responsive date pickers, tag editing, grouped avatars,
copy feedback, progress indicators and layout transitions. See the
[component guide](template-react/README.md#ui-and-tooling) for usage.
The [optional Markdown example](preview/markdown/README.md) and
[browser comparisons](test/parity/README.md) stay outside the npm package.

Mint supports local compact regions with portal inheritance and shared typography roles.
Mint shares control sizing, disabled opacity and overlay layers. The browser
fixtures exercise loading buttons, named icon actions, nested focus recovery,
keyboard selection, toast dismissal and narrow screens in both color schemes.

On 2026-12-24, the React template added required JSON reads, independently
recoverable query regions, vertical tabs, and positioning options for floating
controls. The generated-project checks cover cache reuse, error recovery and
keyboard navigation. The fixture route stays outside the distributed template.

On 2026-12-23, the [React starter home page](template-react/src/features/home/HomePage.tsx) replaced the project links and toast demo with React and Vite keycaps. The SVG circuit responds to presses, respects reduced motion and needs no extra dependencies. System pages still use `CardFrame`.

On 2026-12-19, all 14 Mint component groups adopted neutral light and dark surfaces, ink primary actions and blue selection states. The [Mint guidelines](template-react/AGENTS.md#mint-design-system) cover the 4px grid, shared control sizes, concentric corners and interaction states.

On 2026-12-16, `template-react` was slimmed down to a minimal starter home page ([HomePage.tsx](template-react/src/features/home/HomePage.tsx)), removing the demo `landing` feature, the `/mint` showcase, and the unused Mint-only helpers in [theme.ts](template-react/src/lib/theme.ts). The root repository also removed `.npmignore` and trimmed [scripts/catalog.json](scripts/catalog.json) to shared tooling versions only.

On 2026-12-16, `create-lve` removed `template-react-rsbuild` and the `--template` flag to converge on a single React template (`template-react`: Vite 8 + TanStack Router + TanStack Query + Vitest). The previous `template-react-rsbuild` template remains available in Git history up to `v0.17.0`.

On 2026-12-16, `create-lve` removed `template-vue` and `template-solid` (along with the Solid-specific Bun detection and `src/Document.tsx` handling) to focus on the two React templates (`react-rsbuild` and `react`). The previous Vue and Solid templates remain available in Git history up to `v0.16.0`.

On 2026-12-16, `react-rsbuild` became the default CLI template and unified its styling layer back on Tailwind CSS v4 with Mint `light-dark()` semantic tokens, `cva`, `cn`, and `ds/no-restyle` (removing `@rsbuild/plugin-typed-css-modules`, hash-only CSS Modules, and `ds/tailwind-layout-only`, while keeping the three motion-only `*.module.css` files shared with `template-react` via [scripts/catalog.json](scripts/catalog.json)). `template-react-rsbuild/rsbuild.config.ts` wired `public/favicon.png`, `pnpm build` ran `pnpm typecheck && rsbuild build`, and `template-react-rsbuild/src/lib/http.ts` returned `Promise<T>` (`T = void` default for write helpers) with unified 2xx text/JSON parsing.

On 2026-12-16 (later the same day), the `react-rsbuild` template fixed several React Router v8 and Rsbuild issues found in a pitfalls review: a root `HydrateFallback` removed the "No `HydrateFallback` element provided" console warning and the blank first paint, `RouterProvider` came from `react-router/dom`, routes lived in a data-only `template-react-rsbuild/src/app/routes.ts` with router tests (home, 404, and error retry), the error page could retry and hid error details in production, `import.meta.env` was strictly typed, `/api` was proxied in development, `<html lang>` was set, and the README documented SPA deployment and sub-path `basename`. `template-react-rsbuild/AGENTS.md` showed the lazy-route loader pattern with TanStack Query.

On 2026-12-16, the `react-rsbuild` template became a minimal starter. Its 14 Base UI primitives and pages styled appearance with typed CSS Modules in `@layer components` (hash-only class names in production), and Tailwind was limited to layout by the `ds/tailwind-layout-only` Oxlint rule (`template-react-rsbuild/AGENTS.md`). The `/mint` showcase, the unused external store, and the Mint-only theme helpers were removed, and the home page was replaced with a small example of the conventions (`template-react-rsbuild/src/features/home/HomePage.tsx`). `cva` and `cn` were replaced by a 23-line `cx` helper. The Vite `react` template was unchanged and kept its `/mint` showcase.

On 2026-12-11, `create-lve` added the `react-rsbuild` template (`template-react-rsbuild`) built on Rsbuild 2 (Rspack 2.3 + SWC Next + React Compiler) with React Router Data Mode, TanStack Query, 14 owned `@base-ui/react` primitives styled with Mint `light-dark()` semantic tokens in `template-react-rsbuild/src/styles.css`, the `ds/no-restyle` Oxlint plugin (`template-react-rsbuild/oxlint-ds-plugin.mjs`), an interactive `/mint` design system showcase, and Rstest + `happy-dom` unit and component tests. The Vite `react` template (`template-react`) also removed its vendored `shadcn` CLI config and stylesheet (`components.json` and `src/styles/shadcn.css`) and adopted the owned Mint `light-dark()` design system in [src/styles.css](template-react/src/styles.css), 14 `@base-ui/react` primitives, interactive `/mint` showcase, and `ds/no-restyle` Oxlint guardrail ([oxlint-ds-plugin.mjs](template-react/oxlint-ds-plugin.mjs)).

On 2026-12-03, the Solid template reorganized into a three-layer structure (`src/routes`, `src/features`, and `src/ui`), unified all components under `template-solid/src/ui/index.ts`, added `Combobox`, `SegmentedControl`, `Drawer`, `AlertDialog`, and a persistent light/dark theme toggle, and expanded the suite to 14 component tests.

The [v0.9.0 release](https://github.com/ieuforu/create-lve/releases/tag/v0.9.0) expands the Solid starter with a searchable gallery of 20 examples, four layout samples, a print portfolio, and a studio dashboard. The design system (`template-solid/src/ui/index.ts`) exports responsive navigation, form controls, menus, dialogs, and notifications. The portfolio and dashboard share a browser-local studio profile. On 2026-11-27 the Bun project passed its production build and nine tests. Desktop and mobile Chrome checks on the production preview covered navigation, filters, validation, and saved profile changes.

On 2026-11-27, the Vue template raised its `vue-tsc` minimum to 3.3.14. A fresh install resolved both `vue-tsc` and `@vue/language-core` to 3.3.14 and passed type checking, the production build, the unit test and three Chromium tests. Both packages include the fix for [CVE-2026-135398](https://github.com/vuejs/language-tools/security/advisories/GHSA-vgrw-xjpj-wh8r).

The Solid template now uses the React template’s pinned `tsrs` and TypeScript 7.1 beta versions for type checking. On 2026-11-27, generated Solid projects passed checks and production builds with pnpm on Node 22.18.0 and 26.13.1 and with Bun 1.4.5. An invalid Solid JSX prop produced a type error and stopped the build before Vite ran.

The [v0.8.1 release](https://github.com/ieuforu/create-lve/releases/tag/v0.8.1) sets the Vite dependency to `^8.4.0` in the React, Vue and Solid templates. On 2026-11-27, all three built and passed their checks with Vite 8.4.0 on Node 26.13.1. React and Vue also passed their Chromium end-to-end tests. The Solid template passed its checks and production build with Bun 1.4.5 as well.

The [v0.8.0 release](https://github.com/ieuforu/create-lve/releases/tag/v0.8.0) adds the Forma Studio Solid template with Bun support. Generated projects include six interactive examples, search, categories and browser-local bookmarks.

Verified against the 0.7.3 CLI baseline (`c9a1fcc`) using a local npm tarball. The Solid project passed installation, type checking, lint, four component tests and production builds on Node 22.18.0 and 26.13.1. Chrome checks covered the generated gallery, keyboard interactions, filters, persistent bookmarks and responsive layouts.

Bun 1.4.5 and pnpm 12.4.2 each generated a Solid project with its own lockfile and passed checks and production builds. The Bun build was also served from `dist/client/` using a plain static HTTP server and verified in Chrome.

## License

[MIT](./LICENSE)
