import { Button, buttonVariants } from '#/components/ui/button'
import { toast } from '#/components/ui/toast'
import { toggleColorScheme } from '#/lib/theme'

const NEXT_STEPS = [
  { path: 'src/features/home', note: 'Replace this page with your first feature.' },
  { path: 'src/components/ui', note: '14 owned Base UI primitives styled with Tailwind v4.' },
  { path: 'AGENTS.md', note: 'Architecture and styling rules for you and your agents.' },
] as const

export function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-5">
        <span className="text-sm font-semibold tracking-tight">React + Rsbuild</span>
        <Button type="button" variant="ghost" size="sm" onClick={toggleColorScheme}>
          <span className="dark:hidden">Dark</span>
          <span className="hidden dark:inline">Light</span>
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <p className="font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase">
          Rsbuild 2 · React 19 · Base UI
        </p>
        <h1 className="mt-4 text-[clamp(2.5rem,1.6rem+3.6vw,4.5rem)] leading-none font-semibold tracking-[-0.045em] text-balance">
          Start building.
        </h1>
        <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-pretty text-muted-foreground">
          Tailwind CSS v4 with Mint semantic tokens, 14 owned Base UI primitives, and lint
          guardrails out of the box. Edit this page and save to see it update instantly.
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
            <li
              key={step.path}
              className="flex flex-col gap-1.5 rounded-md border border-border bg-card p-4"
            >
              <code className="font-mono text-[13px] font-medium">{step.path}</code>
              <span className="text-[13px] leading-normal text-muted-foreground">{step.note}</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
