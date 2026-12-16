import { Button, buttonVariants } from '#/components/ui/button'
import { toast } from '#/components/ui/toast'
import { toggleColorScheme } from '#/lib/theme'
import { cx } from '#/lib/utils'

import styles from './HomePage.module.css'

const NEXT_STEPS = [
  { path: 'src/features/home', note: 'Replace this page with your first feature.' },
  { path: 'src/components/ui', note: '14 owned Base UI primitives styled with CSS Modules.' },
  { path: 'AGENTS.md', note: 'Architecture and styling rules for you and your agents.' },
] as const

export function HomePage() {
  return (
    <div className={cx('flex min-h-svh flex-col', styles.page)}>
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-5">
        <span className={styles.brand}>React + Rsbuild</span>
        <Button type="button" variant="ghost" size="sm" onClick={toggleColorScheme}>
          <span className={styles.iconToDark}>Dark</span>
          <span className={styles.iconToLight}>Light</span>
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <p className={styles.eyebrow}>Rsbuild 2 · React 19 · Base UI</p>
        <h1 className={cx('mt-4', styles.title)}>Start building.</h1>
        <p className={cx('mt-4 max-w-[52ch]', styles.lead)}>
          Tailwind handles layout, CSS Modules own appearance, and lint keeps the two apart. Edit
          this page and save to see it update instantly.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={() => toast.success('Everything is wired up.')}>
            Show a toast
          </Button>
          <a
            href="https://rsbuild.rs"
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'outline' })}
          >
            Rsbuild docs
          </a>
        </div>

        <ul className="mt-14 grid gap-3 sm:grid-cols-3">
          {NEXT_STEPS.map((step) => (
            <li key={step.path} className={cx('flex flex-col gap-1.5 p-4', styles.step)}>
              <code className={styles.stepPath}>{step.path}</code>
              <span className={styles.stepNote}>{step.note}</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
