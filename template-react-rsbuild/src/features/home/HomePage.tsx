import { type ReactNode, useEffect, useState } from 'react'

import { Button, buttonVariants } from '#/components/ui/button'
import { toggleColorScheme } from '#/lib/theme'
import { cx } from '#/lib/utils'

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
    meta: 'BASE UI / MINT DS',
    title: 'UI',
    description:
      '14 owned Base UI primitives styled with CSS Modules and semantic tokens, guarded by oxlint ds/no-restyle.',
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

export interface HomePageProps {
  renderMintLink?: (props: { className: string; children: ReactNode }) => ReactNode
}

export function HomePage({ renderMintLink }: HomePageProps) {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null)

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

  const navMintClass = cx('inline-flex items-center gap-1', styles.navLink, styles.focusRing)
  const heroMintClass = buttonVariants({ variant: 'outline', size: 'lg' })

  return (
    <div className={cx('min-h-svh', styles.page)}>
      <a href="#content" className={styles.skipLink}>
        Skip to content
      </a>

      <div className="mx-auto w-[min(78rem,calc(100%-2.5rem))] sm:w-[min(78rem,calc(100%-4rem))]">
        <header
          className={cx('flex min-h-20 items-center justify-between gap-6 py-4', styles.header)}
        >
          <a href="#top" className={cx('inline-flex items-center gap-3', styles.focusRing)}>
            <span
              aria-hidden="true"
              className={cx('grid size-9 place-items-center', styles.brandMark)}
            >
              rs
            </span>
            <span className={cx('flex flex-col', styles.brandText)}>
              <span className={styles.brandName}>Rsbuild</span>
              <span className={styles.brandTagline}>React 19 Starter</span>
            </span>
          </a>

          <nav aria-label="Primary" className="flex items-center gap-5 sm:gap-7">
            <a
              href="#architecture"
              className={cx('hidden sm:inline-flex', styles.navLink, styles.focusRing)}
            >
              Architecture
            </a>
            <a
              href="#commands"
              className={cx('hidden sm:inline-flex', styles.navLink, styles.focusRing)}
            >
              Workflow
            </a>
            {renderMintLink ? (
              renderMintLink({ className: navMintClass, children: 'Mint DS' })
            ) : (
              <a href="/mint" className={navMintClass}>
                Mint DS
              </a>
            )}
            <a
              href="https://rsbuild.rs"
              target="_blank"
              rel="noreferrer"
              className={cx(
                'hidden items-center gap-1 sm:inline-flex',
                styles.navLink,
                styles.focusRing,
              )}
            >
              Docs
              <ArrowUpRightIcon />
            </a>
            <Button type="button" variant="outline" size="sm" onClick={toggleColorScheme}>
              <span className={`${styles.iconToDark} items-center gap-1.5`}>
                <MoonIcon />
                <span aria-hidden="true">Dark</span>
                <span className="sr-only">Switch to dark theme</span>
              </span>
              <span className={`${styles.iconToLight} items-center gap-1.5`}>
                <SunIcon />
                <span aria-hidden="true">Light</span>
                <span className="sr-only">Switch to light theme</span>
              </span>
            </Button>
          </nav>
        </header>

        <main id="content">
          <section
            id="top"
            aria-labelledby="hero-heading"
            className={cx('relative overflow-hidden py-20 sm:py-28 lg:py-32', styles.hero)}
          >
            <div className={styles.enter}>
              <p className={cx('inline-flex items-center gap-2.5', styles.eyebrow)}>
                <span aria-hidden="true" className={cx('size-1.5', styles.dot)} />
                Rspack 2.3 · SWC Next · React Compiler
              </p>

              <h1 id="hero-heading" className={`${styles.displayTitle} mt-8 max-w-[16ch]`}>
                Ship fast.
                <em className={styles.displayAccent}>Keep it quiet.</em>
              </h1>

              <p className={cx('mt-8 max-w-[54ch] text-pretty', styles.lead)}>
                A minimal React foundation built on a single Rspack pipeline—Base UI primitives, CSS
                Modules, Data Mode routing, and strict lint boundaries out of the box.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a href="#architecture" className={buttonVariants({ size: 'lg' })}>
                  Inspect structure
                  <ArrowDownIcon />
                </a>
                {renderMintLink ? (
                  renderMintLink({ className: heroMintClass, children: 'Explore Mint DS' })
                ) : (
                  <a href="/mint" className={heroMintClass}>
                    Explore Mint DS
                  </a>
                )}
                <a
                  href="#commands"
                  className={cx(
                    'inline-flex min-h-11 items-center gap-1.5',
                    styles.monoLink,
                    styles.focusRing,
                  )}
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
                <p className={styles.eyebrow}>One-way dependency flow</p>
                <h2 id="architecture-heading" className={`${styles.sectionTitle} mt-3`}>
                  A structure you can trust.
                </h2>
              </div>
              <p className={styles.sectionIndex}>01 / ARCHITECTURE</p>
            </div>

            <div
              className={cx(
                'mt-12 grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4',
                styles.layerGrid,
              )}
            >
              {LAYERS.map((layer) => (
                <article
                  key={layer.title}
                  className={cx(
                    'flex min-h-72 flex-col justify-between p-6 sm:p-7',
                    styles.layerCard,
                  )}
                >
                  <div className={cx('flex items-center justify-between gap-2', styles.layerMeta)}>
                    <span>{layer.meta}</span>
                    <span>{layer.index}</span>
                  </div>

                  <div className={`${styles.cardEmblem} my-8`} aria-hidden="true">
                    {layer.mark}
                  </div>

                  <div>
                    <h3 className={styles.layerTitle}>{layer.title}</h3>
                    <p className={cx('mt-2.5 text-pretty', styles.body)}>{layer.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div
              aria-label="Dependency direction"
              className={cx(
                'flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-6 py-5',
                styles.flowBar,
              )}
            >
              <strong className={styles.strong}>app</strong>
              <span aria-hidden="true" className={styles.muted}>
                &rarr;
              </span>
              <strong className={styles.strong}>features</strong>
              <span aria-hidden="true" className={styles.muted}>
                &rarr;
              </span>
              <span className={styles.muted}>domain + components/ui + lib</span>
            </div>
          </section>

          <section
            id="commands"
            aria-labelledby="workflow-heading"
            className={cx(styles.enterDelayed, styles.commands, 'py-20 sm:py-24')}
          >
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className={styles.eyebrow}>02 / Workflow</p>
                  <h2 id="workflow-heading" className={`${styles.statementTitle} mt-4`}>
                    One toolchain from dev to test. Nothing duplicated.
                  </h2>
                </div>
                <p className={cx('mt-6 max-w-[44ch] text-pretty', styles.body)}>
                  Oxfmt formats code, Oxlint enforces module and styling boundaries, TypeScript 7
                  checks types, and Rstest reuses your Rsbuild config.
                </p>
              </div>

              <div className={cx('lg:col-span-7', styles.commandList)}>
                {COMMANDS.map((item) => {
                  const isCopied = copiedCmd === item.cmd
                  return (
                    <div
                      key={item.cmd}
                      className={cx(
                        'flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6',
                        styles.commandRow,
                      )}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <code className={cx('block', styles.commandName)}>{item.cmd}</code>
                        <p className={styles.caption}>{item.detail}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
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

        <footer
          className={cx('flex flex-wrap items-center justify-between gap-4 py-8', styles.footer)}
        >
          <p>
            <strong className={styles.footerStrong}>lve</strong> / React + Rsbuild starter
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
