# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

`create-lve` is a scaffolding CLI maintained with pnpm (`index.js` + `config.js`, plain ESM JS, no build step). `template-react/` is copied verbatim into users' new projects, so every file there ships to end users. Follow its architecture guide when editing it: @template-react/AGENTS.md

## Gotchas

- The list of local files and template artifacts to exclude (`.env` and `.env.*` except the root template `.env.example`, `.DS_Store`, `node_modules`, `dist`, `.tanstack`, `pnpm-lock.yaml`, `coverage`, `playwright-report`, `test-results`, `src/routeTree.gen.ts`) is duplicated in: the copy filter in `index.js`, `files` in `package.json`, and `.gitignore`. Keep them in sync.
- Templates use `_gitignore` (npm drops `.gitignore` from packages); the CLI renames it. Never add a `.gitignore` inside a template.
- The CLI rewrites the generated `package.json` `name` / `packageManager` and replaces `<title>` and `__APP_NAME__` in `index.html`.
- `template-react/src/routeTree.gen.ts` is generated — never edit it.
- All CLI user-facing text is Chinese, and `test/cli.test.js` asserts on those strings. Update tests when wording changes.
- Style is oxfmt with no semicolons and single quotes; `template-react` has its own formatter and linter configuration.
- Shared dependency versions (`package.json` and `template-react/package.json`) are governed by `scripts/catalog.json` and `scripts/sync.mjs`. Edit `scripts/catalog.json` and run `pnpm sync`.

## Verification

- CLI changes: `pnpm check` (`sync:check` + `fmt:check` + `oxlint` + `node --test test/cli.test.js test/ds-plugin.test.js`).
- Template changes: also `cd template-<name> && pnpm install && pnpm check` (template lockfiles are gitignored).
- `pnpm test:contracts` uses the template lockfile, cached packages and Chromium to verify a generated project with repository-only fixtures.
- `pnpm test:smoke` generates the React starter, installs and builds it (slow, needs network) — ask before running it. `LVE_BROWSER_TESTS=1` adds Playwright e2e.

## Git and releases

- Small changes go directly to `main`; larger changes go on a branch with a PR.
- Commits use Conventional Commits with scopes, e.g. `fix(react): …`, `refactor(template-react): …`.
- Never bump `version` by hand. Releases use `pnpm release:patch|minor|major` (see `RELEASING.md`), which tags and pushes, and that triggers the npm publish. Only run a release when asked.
