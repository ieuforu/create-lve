# Changelog

Selected milestones from the [create-lve](README.md) project history. The [release list](https://github.com/ieuforu/create-lve/releases) includes versioned release notes.

## [v0.23.1](https://github.com/ieuforu/create-lve/releases/tag/v0.23.1)

- The React starter now explains how to keep drafts and tasks alive across
  navigation, isolate frequent updates, reconcile concurrent writes, and
  prevent duplicate submissions.
- A browser test checks that separate visits to the same URL restore their own
  scroll positions. The [interaction stress tests](preview/stress/README.md)
  cover streaming, cancellation, recovery, and long lists. Both stay in the
  repository and add no runtime code or dependencies to generated projects.

## [v0.23.0](https://github.com/ieuforu/create-lve/releases/tag/v0.23.0)

- The CLI preserves Git-only directories and refuses to clear populated repositories,
  worktrees, bare repositories or directories containing them. It checks the target
  again before writing and reports how to resume an interrupted installation.
- Generated apps show loading feedback on slow starts and navigations. Users can
  reload the current URL after an entry script or route asset fails to load.
  Ordinary loader errors still support an in-place retry.
- Mint menus skip disabled items at the ends of a list while respecting focus
  looping. Escape returns from a tag to its input before closing a parent dialog.
- Starter-specific browser tests now live in this repository so replacing the
  home page does not require editing tests. The release checks enforce compressed
  asset budgets and exclude local environment files from the package.

## React starter and Mint updates

On 2026-12-24, the React template added required JSON reads, independently
recoverable query regions, vertical tabs, and positioning options for floating
controls. The generated-project checks cover cache reuse, error recovery and
keyboard navigation. The fixture route stays outside the distributed template.

On 2026-12-23, the [React starter home page](template-react/src/features/home/HomePage.tsx) replaced the project links and toast demo with React and Vite keycaps. The SVG circuit responds to presses, respects reduced motion and needs no extra dependencies. System pages still use `CardFrame`.

On 2026-12-19, all 14 Mint component groups adopted neutral light and dark surfaces, ink primary actions and blue selection states. The [Mint guidelines](template-react/AGENTS.md#mint-design-system) cover the 4px grid, shared control sizes, concentric corners and interaction states.

## Consolidation on React and Vite

On 2026-12-16, `template-react` was slimmed down to a minimal starter home page ([HomePage.tsx](template-react/src/features/home/HomePage.tsx)), removing the demo `landing` feature, the `/mint` showcase, and the unused Mint-only helpers in [theme.ts](template-react/src/lib/theme.ts). The root repository also removed `.npmignore` and trimmed [scripts/catalog.json](scripts/catalog.json) to shared tooling versions only.

On 2026-12-16, `create-lve` removed `template-react-rsbuild` and the `--template` flag to converge on a single React template (`template-react` with Vite 8, TanStack Router, TanStack Query and Vitest). The previous `template-react-rsbuild` template remains available in Git history up to `v0.17.0`.

On 2026-12-16, `create-lve` removed `template-vue` and `template-solid` (along with the Solid-specific Bun detection and `src/Document.tsx` handling) to focus on the two React templates (`react-rsbuild` and `react`). The previous Vue and Solid templates remain available in Git history up to `v0.16.0`.

On 2026-12-16, `react-rsbuild` became the default CLI template and unified its styling layer back on Tailwind CSS v4 with Mint `light-dark()` semantic tokens, `cva`, `cn`, and `ds/no-restyle` (removing `@rsbuild/plugin-typed-css-modules`, hash-only CSS Modules, and `ds/tailwind-layout-only`, while keeping the three motion-only `*.module.css` files shared with `template-react` via [scripts/catalog.json](scripts/catalog.json)). `template-react-rsbuild/rsbuild.config.ts` wired `public/favicon.png`, `pnpm build` ran `pnpm typecheck && rsbuild build`, and `template-react-rsbuild/src/lib/http.ts` returned `Promise<T>` (`T = void` default for write helpers) with unified 2xx text/JSON parsing.

On 2026-12-16 (later the same day), the `react-rsbuild` template fixed several React Router v8 and Rsbuild issues found in a review. A root `HydrateFallback` removed the "No `HydrateFallback` element provided" console warning and the blank first paint, `RouterProvider` came from `react-router/dom`, routes lived in a data-only `template-react-rsbuild/src/app/routes.ts` with router tests (home, 404, and error retry), the error page could retry and hid error details in production, `import.meta.env` was strictly typed, `/api` was proxied in development, `<html lang>` was set, and the README documented SPA deployment and sub-path `basename`. `template-react-rsbuild/AGENTS.md` showed the lazy-route loader pattern with TanStack Query.

On 2026-12-16, the `react-rsbuild` template became a minimal starter. Its 14 Base UI primitives and pages styled appearance with typed CSS Modules in `@layer components` (hash-only class names in production), and Tailwind was limited to layout by the `ds/tailwind-layout-only` Oxlint rule (`template-react-rsbuild/AGENTS.md`). The `/mint` showcase, the unused external store, and the Mint-only theme helpers were removed, and the home page was replaced with a small example of the conventions (`template-react-rsbuild/src/features/home/HomePage.tsx`). `cva` and `cn` were replaced by a 23-line `cx` helper. The Vite `react` template was unchanged and kept its `/mint` showcase.

## React and Solid template development

On 2026-12-11, `create-lve` added the `react-rsbuild` template (`template-react-rsbuild`) built on Rsbuild 2 (Rspack 2.3 + SWC Next + React Compiler) with React Router Data Mode, TanStack Query, 14 owned `@base-ui/react` primitives styled with Mint `light-dark()` semantic tokens in `template-react-rsbuild/src/styles.css`, the `ds/no-restyle` Oxlint plugin (`template-react-rsbuild/oxlint-ds-plugin.mjs`), an interactive `/mint` design system showcase, and Rstest + `happy-dom` unit and component tests. The Vite `react` template (`template-react`) also removed its vendored `shadcn` CLI config and stylesheet (`components.json` and `src/styles/shadcn.css`) and adopted the owned Mint `light-dark()` design system in [src/styles.css](template-react/src/styles.css), 14 `@base-ui/react` primitives, interactive `/mint` showcase, and `ds/no-restyle` Oxlint guardrail ([oxlint-ds-plugin.mjs](template-react/oxlint-ds-plugin.mjs)).

On 2026-12-03, the Solid template reorganized into a three-layer structure (`src/routes`, `src/features`, and `src/ui`), unified all components under `template-solid/src/ui/index.ts`, added `Combobox`, `SegmentedControl`, `Drawer`, `AlertDialog`, and a persistent light/dark theme toggle, and expanded the suite to 14 component tests.

## Earlier releases and compatibility checks

The [v0.9.0 release](https://github.com/ieuforu/create-lve/releases/tag/v0.9.0) expands the Solid starter with a searchable gallery of 20 examples, four layout samples, a print portfolio, and a studio dashboard. The design system (`template-solid/src/ui/index.ts`) exports responsive navigation, form controls, menus, dialogs, and notifications. The portfolio and dashboard share a browser-local studio profile. On 2026-11-27 the Bun project passed its production build and nine tests. Desktop and mobile Chrome checks on the production preview covered navigation, filters, validation, and saved profile changes.

On 2026-11-27, the Vue template raised its `vue-tsc` minimum to 3.3.14. A fresh install resolved both `vue-tsc` and `@vue/language-core` to 3.3.14 and passed type checking, the production build, the unit test and three Chromium tests. Both packages include the fix for [CVE-2026-135398](https://github.com/vuejs/language-tools/security/advisories/GHSA-vgrw-xjpj-wh8r).

The Solid template now uses the React template’s pinned `tsrs` and TypeScript 7.1 beta versions for type checking. On 2026-11-27, generated Solid projects passed checks and production builds with pnpm on Node 22.18.0 and 26.13.1 and with Bun 1.4.5. An invalid Solid JSX prop produced a type error and stopped the build before Vite ran.

The [v0.8.1 release](https://github.com/ieuforu/create-lve/releases/tag/v0.8.1) sets the Vite dependency to `^8.4.0` in the React, Vue and Solid templates. On 2026-11-27, all three built and passed their checks with Vite 8.4.0 on Node 26.13.1. React and Vue also passed their Chromium end-to-end tests. The Solid template passed its checks and production build with Bun 1.4.5 as well.

The [v0.8.0 release](https://github.com/ieuforu/create-lve/releases/tag/v0.8.0) adds the Forma Studio Solid template with Bun support. Generated projects include six interactive examples, search, categories and browser-local bookmarks.

Verified against the 0.7.3 CLI baseline (`c9a1fcc`) using a local npm tarball. The Solid project passed installation, type checking, lint, four component tests and production builds on Node 22.18.0 and 26.13.1. Chrome checks covered the generated gallery, keyboard interactions, filters, persistent bookmarks and responsive layouts.

Bun 1.4.5 and pnpm 12.4.2 each generated a Solid project with its own lockfile and passed checks and production builds. The Bun build was also served from `dist/client/` using a plain static HTTP server and verified in Chrome.
