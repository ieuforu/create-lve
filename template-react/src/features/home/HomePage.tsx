import { IconButton } from '#/components/ui/button'
import { toggleColorScheme } from '#/lib/theme'

import layers from './layers.svg'
import { Circuit } from './Circuit'

export function HomePage() {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[58rem] items-center gap-2 px-4">
        <span className="mr-auto flex items-center gap-2 text-lg font-bold tracking-tight">
          <img src={layers} alt="" width="28" height="28" />
          create-lve
        </span>
        <IconButton
          type="button"
          aria-label="Toggle color scheme"
          size="sm"
          onClick={toggleColorScheme}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="dark:hidden" d="M20.7 14.1A9 9 0 0 1 9.9 3.3 9 9 0 1 0 20.7 14.1Z" />
            <g className="hidden dark:inline">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
            </g>
          </svg>
        </IconButton>
      </header>
      <main className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center p-4 pb-[clamp(3rem,15svh,10rem)] text-center">
        <Circuit />
        <h1 className="text-[clamp(2.25rem,8vw,4.5rem)] leading-[1.1] font-bold tracking-tighter">
          React{' '}
          <span className="font-normal bg-linear-to-r from-sky-500 to-violet-500 bg-clip-text text-transparent">
            +
          </span>{' '}
          Vite
        </h1>
        <p className="mt-4 text-lg text-balance text-muted-foreground">
          A React starter with TypeScript and Tailwind CSS.
        </p>
      </main>
    </>
  )
}
