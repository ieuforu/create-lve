# create-lve

[![CI](https://github.com/ieuforu/create-lve/actions/workflows/ci.yml/badge.svg)](https://github.com/ieuforu/create-lve/actions/workflows/ci.yml)

Create a React 19 and TypeScript app with Vite 8, file-based routing, shared
query caching and Mint UI components you can edit in your project.

## Quick start

Use Node.js `^22.18.0` or `>=24.12.0` with pnpm on your `PATH`.

```sh
pnpm create lve my-app
cd my-app
pnpm dev
```

Replace [HomePage.tsx](template-react/src/features/home/HomePage.tsx) to start
building. Run `pnpm check` for formatting, lint, types and unit tests, then
`pnpm build` for production.

### CLI options

- Run `pnpm create lve` to choose a directory interactively. Use `.` for the current directory.
- For scripts, pass a directory or use `--yes` (`-y`, also `--default`) to accept `react-app`.
  An explicit directory takes precedence.
- Use `--no-install` to skip dependency installation. Run `pnpm install` before starting the app.
- Use `--no-git` to skip Git initialization. The CLI already skips it inside a repository.
- Run `pnpm create lve --help` for examples or `pnpm create lve --version` for the CLI version.

A target containing only a `.git` file or directory keeps its repository. If the
target contains `.git` alongside other files, the CLI stops. It also refuses to
clear bare repositories or directories containing nested repositories or
worktrees. Choose an empty subdirectory such as `apps/web`. Other non-empty
directories require interactive confirmation before clearing, even with `--yes`.

If installation fails, the CLI keeps the generated project and prints a command
to resume setup.

## Current project summary

- **Routes and data.** TanStack Router maps URLs to features and splits route
  code. Loaders and components share TanStack Query cache entries. A
  `QueryBoundary` lets a failed panel retry while the rest of the page stays usable.
- **UI.** Mint combines Base UI primitives and Tailwind CSS v4 with shared
  sizing, light and dark themes, and compact layouts. See the
  [component guide](template-react/README.md#ui-and-tooling) and
  [design guidelines](template-react/AGENTS.md#mint-design-system).
- **Tooling.** Vite runs React Compiler. Oxfmt and Oxlint check formatting and
  architecture boundaries. Vitest and Playwright cover units and browser flows.

See the [starter guide](template-react/README.md) for adding a feature and the
[changelog](https://github.com/ieuforu/create-lve/blob/main/CHANGELOG.md) for earlier templates and releases.

## Maintaining the CLI and template

From a fresh checkout, install dependencies and Chromium once.

```sh
pnpm install
pnpm --dir template-react install
pnpm --dir template-react exec playwright install chromium
```

Run `pnpm check` for dependency alignment, formatting, lint and CLI tests.
Run `pnpm test:contracts` with port 4173 free to generate a temporary project
offline using the template lockfile and cached packages.

The check builds and tests the untouched starter first. Gzipped assets across
all chunks must stay within **155 KiB of JavaScript** and **19 KiB of CSS**.
It then adds [browser fixtures](https://github.com/ieuforu/create-lve/tree/main/test/contracts) to the temporary project and
exercises the production build in Chromium. CI repeats this with a fresh install.

Keep product-specific behavior in the app. Reproduce shared failures with a
focused unit test or browser fixture. The
[interaction stress tests](https://github.com/ieuforu/create-lve/blob/main/preview/stress/README.md),
[Markdown example](https://github.com/ieuforu/create-lve/blob/main/preview/markdown/README.md),
and [optional Mint comparisons](https://github.com/ieuforu/create-lve/blob/main/test/parity/README.md) stay outside the npm package.

## License

[MIT](./LICENSE)
