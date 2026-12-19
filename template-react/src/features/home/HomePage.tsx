import { Button, buttonVariants } from '#/components/ui/button'
import { Card, CardFrame, CardFrameFooter } from '#/components/ui/card'
import { toast } from '#/components/ui/toast'
import { toggleColorScheme } from '#/lib/theme'

const NEXT_STEPS = [
  { path: 'src/features/home', note: 'Edit this page.' },
  { path: 'src/routes', note: 'Add a route and load its data.' },
  { path: 'src/components/ui', note: 'Explore the Mint components.' },
] as const

export function HomePage() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-xl flex-col px-4 py-6">
      <header className="flex items-center justify-between">
        <span className="text-base font-semibold tracking-tight">React + Vite</span>
        <Button type="button" variant="ghost" size="sm" onClick={toggleColorScheme}>
          <span className="dark:hidden">Dark</span>
          <span className="hidden dark:inline">Light</span>
        </Button>
      </header>

      <main className="my-auto py-12">
        <h1 className="mb-6 text-4xl font-semibold tracking-tight">Start building.</h1>
        <CardFrame>
          <Card aria-label="Project files">
            <ul className="divide-y divide-border px-4">
              {NEXT_STEPS.map((step) => (
                <li
                  key={step.path}
                  className="flex flex-col gap-1 py-4 text-sm sm:flex-row sm:justify-between"
                >
                  <code className="font-mono text-(length:--text-compact) font-medium">
                    {step.path}
                  </code>
                  <span className="text-muted-foreground">{step.note}</span>
                </li>
              ))}
            </ul>
          </Card>
          <CardFrameFooter>
            <a
              href="https://vite.dev"
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Vite docs
            </a>
            <Button type="button" onClick={() => toast.success('Everything is wired up.')}>
              Show a toast
            </Button>
          </CardFrameFooter>
        </CardFrame>
      </main>
    </div>
  )
}
