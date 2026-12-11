import { useEffect, useState } from 'react'

import { Button, buttonVariants } from '#/components/ui/button'

import styles from './HomePage.module.css'

const LAYERS = [
  {
    index: '01',
    meta: 'APP / ROUTER',
    title: 'App',
    description:
      'Data Mode router and providers wired in one place. Lazy-loads features without extra bundler plugins.',
    mark: <AppMark />,
  },
  {
    index: '02',
    meta: 'ISOLATED / OWNED',
    title: 'Features',
    description:
      'Self-contained product slices with local queries and module styles. Cross-feature imports are blocked by lint.',
    mark: <FeatureMark />,
  },
  {
    index: '03',
    meta: 'BASE UI / CVA / CN',
    title: 'UI',
    description:
      'Accessible headless primitives composed with semantic Tailwind v4 tokens and scoped CSS Modules.',
    mark: <UiMark />,
  },
  {
    index: '04',
    meta: 'FETCH / QUERY / RSTEST',
    title: 'Infra',
    description:
      'Zero-dependency native fetch wrapper, TanStack Query caching, and Rstest sharing the same Rspack config.',
    mark: <InfraMark />,
  },
] as const

const COMMANDS = [
  { cmd: 'pnpm dev', detail: 'Start Rsbuild 2 dev server' },
  { cmd: 'pnpm check', detail: 'Format, Oxlint, TS 7, and Rstest' },
  { cmd: 'pnpm test', detail: 'Run Rstest via Rspack adapter' },
  { cmd: 'pnpm build', detail: 'Typecheck and production bundle' },
] as const

function getStoredScheme(): 'light' | 'dark' | null {
  try {
    const value = localStorage.getItem('color-scheme')
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function applySchemeMeta(scheme: 'light' | 'dark' | null) {
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.setAttribute('content', scheme ?? 'light dark')
  }
}

function toggleColorScheme() {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const systemScheme = systemDark ? 'dark' : 'light'
  const currentRendered = getStoredScheme() ?? systemScheme
  const target = currentRendered === 'dark' ? 'light' : 'dark'
  const nextStored = target === systemScheme ? null : target

  try {
    if (nextStored) {
      localStorage.setItem('color-scheme', nextStored)
    } else {
      localStorage.removeItem('color-scheme')
    }
  } catch {
    // Apply to current document even if storage is blocked.
  }

  applySchemeMeta(nextStored)
}

export function HomePage() {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null)

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'color-scheme') {
        applySchemeMeta(getStoredScheme())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!copiedCmd) return
    const timer = window.setTimeout(() => setCopiedCmd(null), 1600)
    return () => window.clearTimeout(timer)
  }, [copiedCmd])

  const handleCopy = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command)
      setCopiedCmd(command)
    } catch {
      setCopiedCmd(null)
    }
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <a href="#content" className={styles.skipLink}>
        Skip to content
      </a>

      <div className="mx-auto w-[min(78rem,calc(100%-2.5rem))] sm:w-[min(78rem,calc(100%-4rem))]">
        <header className="flex min-h-20 items-center justify-between gap-6 border-b border-border py-4">
          <a
            href="#top"
            className="inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full border border-foreground font-serif text-base italic"
            >
              rs
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-xs font-semibold tracking-[0.14em] uppercase">Rsbuild</span>
              <span className="font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground">
                React 19 Starter
              </span>
            </span>
          </a>

          <nav aria-label="Primary" className="flex items-center gap-5 sm:gap-7">
            <a
              href="#architecture"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:inline-flex"
            >
              Architecture
            </a>
            <a
              href="#commands"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:inline-flex"
            >
              Workflow
            </a>
            <a
              href="https://rsbuild.rs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Docs
              <ArrowUpRightIcon />
            </a>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-none font-mono text-xs"
              onClick={toggleColorScheme}
            >
              <span className={`${styles.iconToDark} items-center gap-1.5`}>
                <MoonIcon />
                <span>Dark</span>
                <span className="sr-only">Switch to dark theme</span>
              </span>
              <span className={`${styles.iconToLight} items-center gap-1.5`}>
                <SunIcon />
                <span>Light</span>
                <span className="sr-only">Switch to light theme</span>
              </span>
            </Button>
          </nav>
        </header>

        <main id="content">
          <section
            id="top"
            aria-labelledby="hero-heading"
            className="relative overflow-hidden border-b border-border py-20 sm:py-28 lg:py-32"
          >
            <div className={styles.enter}>
              <p className="inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                Rspack 2.3 · SWC Next · React Compiler
              </p>

              <h1 id="hero-heading" className={`${styles.displayTitle} mt-8 max-w-[16ch]`}>
                Ship fast.
                <em className={styles.displayAccent}>Keep it quiet.</em>
              </h1>

              <p className="mt-8 max-w-[54ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                A minimal React foundation built on a single Rspack pipeline—Tailwind v4 tokens,
                Base UI primitives, Data Mode routing, and strict lint boundaries out of the box.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <a
                  href="#architecture"
                  className={buttonVariants({ size: 'lg', className: 'rounded-none px-6' })}
                >
                  Inspect structure
                  <ArrowDownIcon />
                </a>
                <a
                  href="#commands"
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  Run checks
                  <ArrowUpRightIcon />
                </a>
              </div>
            </div>

            <HeroWireframe />
          </section>

          <section
            id="architecture"
            aria-labelledby="architecture-heading"
            className="py-20 sm:py-24"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  One-way dependency flow
                </p>
                <h2 id="architecture-heading" className={`${styles.sectionTitle} mt-3`}>
                  A structure you can trust.
                </h2>
              </div>
              <p className="font-mono text-xs tracking-[0.12em] text-muted-foreground">
                01 / ARCHITECTURE
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {LAYERS.map((layer) => (
                <article
                  key={layer.title}
                  className="flex min-h-72 flex-col justify-between bg-card p-6 text-card-foreground sm:p-7"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground">
                    <span>{layer.meta}</span>
                    <span>{layer.index}</span>
                  </div>

                  <div className={`${styles.cardEmblem} my-8 text-foreground`} aria-hidden="true">
                    {layer.mark}
                  </div>

                  <div>
                    <h3 className="text-xl font-medium tracking-tight">{layer.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-pretty text-muted-foreground">
                      {layer.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div
              aria-label="Dependency direction"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-x border-b border-border bg-card px-6 py-5 font-mono text-xs tracking-[0.08em] uppercase sm:text-sm"
            >
              <strong className="font-semibold text-foreground">app</strong>
              <span aria-hidden="true" className="text-muted-foreground">
                &rarr;
              </span>
              <strong className="font-semibold text-foreground">features</strong>
              <span aria-hidden="true" className="text-muted-foreground">
                &rarr;
              </span>
              <span className="text-muted-foreground">components/ui + lib</span>
            </div>
          </section>

          <section
            id="commands"
            aria-labelledby="workflow-heading"
            className={`${styles.enterDelayed} border-t border-border py-20 sm:py-24`}
          >
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    02 / Workflow
                  </p>
                  <h2 id="workflow-heading" className={`${styles.statementTitle} mt-4`}>
                    One toolchain from dev to test. Nothing duplicated.
                  </h2>
                </div>
                <p className="mt-6 max-w-[44ch] text-sm leading-relaxed text-pretty text-muted-foreground">
                  Oxfmt formats and sorts Tailwind classes, Oxlint enforces module boundaries,
                  TypeScript 7 checks types, and Rstest reuses your Rsbuild config.
                </p>
              </div>

              <div className="border border-border bg-card lg:col-span-7">
                {COMMANDS.map((item, idx) => {
                  const isCopied = copiedCmd === item.cmd
                  return (
                    <div
                      key={item.cmd}
                      className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6 ${
                        idx > 0 ? 'border-t border-border' : ''
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <code className="block font-mono text-sm font-medium text-foreground">
                          {item.cmd}
                        </code>
                        <p className="text-xs text-muted-foreground">{item.detail}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-none font-mono text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => handleCopy(item.cmd)}
                      >
                        {isCopied ? 'Copied' : 'Copy'}
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-8 font-mono text-xs tracking-[0.06em] text-muted-foreground">
          <p>
            <strong className="font-medium text-foreground">lve</strong> / React + Rsbuild starter
          </p>
          <p>Rsbuild 2 · React 19 · TypeScript 7 · Oxc</p>
        </footer>
      </div>
    </div>
  )
}

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <path
        d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <path
        d="M8 3.5v9M4.5 9 8 12.5 11.5 9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M12.4 3.6l-1.05 1.05M4.65 11.35 3.6 12.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <path
        d="M12.8 9.8A5.2 5.2 0 0 1 6.2 3.2a5.5 5.5 0 1 0 6.6 6.6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HeroWireframe() {
  return (
    <svg viewBox="0 0 320 320" fill="none" className={styles.heroWireframe} aria-hidden="true">
      <rect x="44" y="44" width="232" height="232" />
      <rect x="92" y="92" width="136" height="136" />
      <line x1="44" y1="44" x2="276" y2="276" />
      <line x1="276" y1="44" x2="44" y2="276" />
      <circle cx="160" cy="160" r="68" />
    </svg>
  )
}

function AppMark() {
  return (
    <svg viewBox="0 0 56 56" fill="none">
      <circle cx="14" cy="14" r="5" />
      <circle cx="42" cy="28" r="5" />
      <circle cx="18" cy="44" r="5" />
      <path d="M19 14c12 0 18 4 18 9M38 32c-5 7-10 11-15 12" />
    </svg>
  )
}

function FeatureMark() {
  return (
    <svg viewBox="0 0 56 56" fill="none">
      <rect x="9" y="11" width="16" height="15" />
      <rect x="31" y="11" width="16" height="34" />
      <rect x="9" y="32" width="16" height="13" />
      <path d="M13 17h8M35 17h8M35 23h6" />
    </svg>
  )
}

function UiMark() {
  return (
    <svg viewBox="0 0 56 56" fill="none">
      <rect x="9" y="11" width="38" height="34" />
      <path d="M9 20h38M15 15.5h.5M20 15.5h.5M25 15.5h.5M16 28h12v10H16zM34 28h7M34 33h7M34 38h5" />
    </svg>
  )
}

function InfraMark() {
  return (
    <svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="15" rx="16" ry="6" />
      <path d="M12 15v13c0 3.3 7.2 6 16 6s16-2.7 16-6V15M12 28v13c0 3.3 7.2 6 16 6s16-2.7 16-6V28" />
    </svg>
  )
}
