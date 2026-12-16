import { type ReactNode, useEffect, useState } from 'react'

import { Badge, type BadgeProps } from '#/components/ui/badge'
import { Button, type ButtonVariantProps } from '#/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog'
import { ErrorBoundary } from '#/components/ui/ErrorBoundary'
import { Input, type InputProps } from '#/components/ui/input'
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger,
} from '#/components/ui/menu'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '#/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Switch } from '#/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { toast } from '#/components/ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '#/components/ui/tooltip'
import {
  applySchemeMeta,
  createTheme,
  getStoredScheme,
  themeToCss,
  type ThemeSeed,
  toggleColorScheme,
} from '#/lib/theme'

import styles from './MintShowcase.module.css'

export interface MintShowcaseProps {
  renderHomeLink?: (props: { className: string; children: ReactNode }) => ReactNode
}

type ButtonVariant = NonNullable<ButtonVariantProps['variant']>
type ButtonSize = NonNullable<ButtonVariantProps['size']>
type BadgeVariant = NonNullable<BadgeProps['variant']>
type InputSize = NonNullable<InputProps['size']>
type InputFont = NonNullable<InputProps['font']>

interface BrandPreset {
  id: string
  label: string
  swatch: string
  seed: Omit<ThemeSeed, 'radius'>
}

const BRAND_PRESETS: readonly BrandPreset[] = [
  {
    id: 'mint',
    label: 'Mint',
    swatch: '#10b981',
    seed: {
      brand: 'light-dark(#10b981, #18e299)',
      brandForeground: 'light-dark(#ffffff, #052016)',
      brandSoft: 'light-dark(rgb(16 185 129 / 0.11), rgb(24 226 153 / 0.14))',
      brandText: 'light-dark(#047857, #34f0aa)',
    },
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    swatch: '#2563eb',
    seed: {
      brand: 'light-dark(#2563eb, #60a5fa)',
      brandForeground: 'light-dark(#ffffff, #06152d)',
      brandSoft: 'light-dark(rgb(37 99 235 / 0.11), rgb(96 165 250 / 0.16))',
      brandText: 'light-dark(#1d4ed8, #93c5fd)',
    },
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: '#d97706',
    seed: {
      brand: 'light-dark(#d97706, #fbbf24)',
      brandForeground: 'light-dark(#ffffff, #231402)',
      brandSoft: 'light-dark(rgb(217 119 6 / 0.12), rgb(251 191 36 / 0.15))',
      brandText: 'light-dark(#b45309, #fcd34d)',
    },
  },
  {
    id: 'coral',
    label: 'Coral',
    swatch: '#e11d48',
    seed: {
      brand: 'light-dark(#e11d48, #fb7185)',
      brandForeground: 'light-dark(#ffffff, #25050d)',
      brandSoft: 'light-dark(rgb(225 29 72 / 0.1), rgb(251 113 133 / 0.15))',
      brandText: 'light-dark(#be123c, #fda4af)',
    },
  },
]

const RADIUS_OPTIONS = [
  { label: 'Compact (6px)', value: '0.375rem' },
  { label: 'Default (10px)', value: '0.625rem' },
  { label: 'Relaxed (14px)', value: '0.875rem' },
] as const

const BUTTON_VARIANTS: readonly ButtonVariant[] = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'destructive',
]

const BUTTON_SIZES: readonly ButtonSize[] = ['sm', 'default', 'lg']

const BADGE_VARIANTS: readonly BadgeVariant[] = [
  'default',
  'brand',
  'secondary',
  'outline',
  'success',
  'destructive',
]

const INPUT_SIZES: readonly InputSize[] = ['sm', 'default', 'lg']
const INPUT_FONTS: readonly InputFont[] = ['sans', 'mono']

const REGION_ITEMS = [
  { label: 'Tokyo (ap-northeast-1)', value: 'ap-northeast-1' },
  { label: 'Frankfurt (eu-central-1)', value: 'eu-central-1' },
  { label: 'Virginia (us-east-1)', value: 'us-east-1' },
] as const

const SURFACES = [
  {
    step: '00',
    name: 'bg-background',
    token: '--background',
    role: 'Page canvas',
    surfaceClass: 'bg-background text-foreground',
  },
  {
    step: '01',
    name: 'bg-muted',
    token: '--muted',
    role: 'Sunken track & well',
    surfaceClass: 'bg-muted text-foreground',
  },
  {
    step: '02',
    name: 'bg-card',
    token: '--card',
    role: 'Resting container',
    surfaceClass: 'bg-card text-card-foreground',
  },
  {
    step: '03',
    name: 'bg-popover',
    token: '--popover',
    role: 'Floating overlay',
    surfaceClass: 'bg-popover text-popover-foreground',
  },
] as const

const ELEVATIONS = [
  {
    name: 'shadow-input',
    token: '--elevation-input',
    role: 'Inset field well',
    className: 'border border-input bg-card shadow-input',
  },
  {
    name: 'shadow-control',
    token: '--elevation-control',
    role: 'Outlined action',
    className: 'border border-input bg-card shadow-control',
  },
  {
    name: 'shadow-card',
    token: '--elevation-card',
    role: 'Resting surface',
    className: 'border border-border bg-card shadow-card',
  },
  {
    name: 'shadow-primary',
    token: '--elevation-primary',
    role: 'Specular ink CTA',
    className: 'border border-transparent bg-primary text-primary-foreground shadow-primary',
  },
  {
    name: 'shadow-overlay',
    token: '--elevation-overlay',
    role: 'Floating popup',
    className: 'border border-border bg-popover text-popover-foreground shadow-overlay',
  },
] as const

const SEMANTIC_SWATCHES = [
  {
    name: 'Primary CTA',
    token: '--primary',
    note: 'Crisp high-contrast ink reserved for primary actions.',
    swatchClass: 'bg-primary text-primary-foreground',
  },
  {
    name: 'Brand Accent',
    token: '--brand',
    note: 'Luminous mint for active states, switches, selection, and focus rings.',
    swatchClass: 'bg-brand text-brand-foreground',
  },
  {
    name: 'Brand Soft',
    token: '--brand-soft',
    note: 'Tinted status pill surface paired with cool mint text.',
    swatchClass: 'bg-brand-soft text-brand-text',
  },
  {
    name: 'Destructive',
    token: '--destructive',
    note: 'Irreversible actions, validation faults, and alerts.',
    swatchClass: 'bg-destructive text-destructive-foreground',
  },
] as const

const CONTRACT_ROWS = [
  {
    target: 'Button, Badge, Input, SelectTrigger, Switch, Checkbox, RadioGroupItem',
    allowed: 'Layout & placement only (w-*, max-w-*, flex-*, shrink-*, m-*, self-*, col-*)',
    customize:
      'Component props (variant, size, font, dot) or CSS Module variants in src/components/ui/',
  },
  {
    target: 'Card, DialogContent, MenuContent, PopoverContent, TabsList, TooltipContent',
    allowed: 'Outer sizing, grid placement, and margin utilities',
    customize: 'variant / size / side / align props and semantic tokens in src/styles.css',
  },
  {
    target: 'CardContent, DialogBody, TabsContent, ErrorBoundary',
    allowed: 'Full internal layout & spacing (exempt layout slots)',
    customize: 'Compose owned primitives inside the container slot',
  },
  {
    target: 'buttonVariants(), badgeVariants(), inputVariants()',
    allowed: 'Layout-only className overrides (preserves native <a href> / <Link> semantics)',
    customize: 'Pass formal variant / size options to the helper call',
  },
] as const

const AGENT_SPEC_MARKDOWN = `# Mint Design System — Agent Specification

- Tokens: \`src/styles.css\` defines \`light-dark()\` semantic tokens driven by \`<meta name="color-scheme">\`.
- Separation rule: \`--primary\` is crisp ink for primary CTAs; \`--brand\` is luminous mint for switches, active indicators, selection, and \`--ring\`.
- Theme helper: \`createTheme(seed)\` and \`themeToCss(theme)\` in \`#/lib/theme\`.
- 14 Owned Primitives (\`#/components/ui/<name>\`):
  \`badge\`, \`button\`, \`card\`, \`checkbox\`, \`dialog\`, \`input\`, \`menu\`, \`popover\`, \`radio-group\`, \`select\`, \`switch\`, \`tabs\`, \`toast\`, \`tooltip\` (+ \`ErrorBoundary\`).
- Guardrail (\`ds/no-restyle\` in \`oxlint-ds-plugin.mjs\`):
  Never pass \`bg-*\`, \`border*\`, \`rounded*\`, \`shadow*\`, \`ring*\`, \`outline*\`, \`text-*\` (color/size), \`font-*\`, \`p-*\`, CSS Module classes, or inline \`style\` to UI primitives outside \`src/components/ui/\`. Keep caller \`className\` strictly for layout, or add a formal variant inside \`src/components/ui/\`.
- Pages (\`ds/tailwind-layout-only\`): in \`src/features\` and \`src/app\`, Tailwind is layout-only; put color, typography, borders, and motion in a co-located \`*.module.css\`.`

function FaultyPreview({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Simulated widget render failure caught locally.')
  }
  return (
    <div className="flex items-center justify-between gap-3 py-1 text-xs">
      <span className="text-muted-foreground">Subtree healthy — navigation shell isolated.</span>
      <Badge variant="success" dot>
        Healthy
      </Badge>
    </div>
  )
}

export function MintShowcase({ renderHomeLink }: MintShowcaseProps) {
  const [brandId, setBrandId] = useState<string>('mint')
  const [radius, setRadius] = useState<string>('0.625rem')

  // Playground states
  const [playgroundTab, setPlaygroundTab] = useState<string>('button')
  const [pgButtonVariant, setPgButtonVariant] = useState<ButtonVariant>('default')
  const [pgButtonSize, setPgButtonSize] = useState<ButtonSize>('default')
  const [pgButtonDisabled, setPgButtonDisabled] = useState<boolean>(false)

  const [pgBadgeVariant, setPgBadgeVariant] = useState<BadgeVariant>('brand')
  const [pgBadgeDot, setPgBadgeDot] = useState<boolean>(true)

  const [pgInputSize, setPgInputSize] = useState<InputSize>('default')
  const [pgInputFont, setPgInputFont] = useState<InputFont>('sans')
  const [pgInputInvalid, setPgInputInvalid] = useState<boolean>(false)
  const [pgInputDisabled, setPgInputDisabled] = useState<boolean>(false)
  const [pgInputValue, setPgInputValue] = useState<string>('mint-prod-cluster-01')

  // Primitives gallery states
  const [region, setRegion] = useState<string>('ap-northeast-1')
  const [rolloutMode, setRolloutMode] = useState<string>('canary')
  const [strictLint, setStrictLint] = useState<boolean>(true)
  const [zeroRuntimeTheme, setZeroRuntimeTheme] = useState<boolean>(true)
  const [checks, setChecks] = useState({
    types: true,
    boundaries: true,
    e2e: false,
  })
  const [releaseTag, setReleaseTag] = useState<string>('v0.13.0')
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const [shouldCrash, setShouldCrash] = useState<boolean>(false)
  const [boundaryResetKey, setBoundaryResetKey] = useState<number>(0)

  const activePreset = BRAND_PRESETS.find((item) => item.id === brandId) ?? BRAND_PRESETS[0]!
  const generatedThemeCss = themeToCss(
    createTheme({
      ...activePreset.seed,
      radius,
    }),
  )
  const isCustomSeed = brandId !== 'mint' || radius !== '0.625rem'

  useEffect(() => {
    applySchemeMeta(getStoredScheme())
    const previousTitle = document.title
    document.title = 'Mint Design System — Primitives & Tokens'
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    const styleId = 'mint-live-theme-seed'
    if (!isCustomSeed) {
      document.getElementById(styleId)?.remove()
      return
    }

    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = styleId
      document.head.append(styleEl)
    }
    styleEl.textContent = generatedThemeCss

    return () => {
      document.getElementById(styleId)?.remove()
    }
  }, [generatedThemeCss, isCustomSeed])

  const allChecked = checks.types && checks.boundaries && checks.e2e
  const someChecked = checks.types || checks.boundaries || checks.e2e
  const parentIndeterminate = someChecked && !allChecked

  const playgroundSnippet =
    playgroundTab === 'button'
      ? `<Button type="button"${pgButtonVariant !== 'default' ? ` variant="${pgButtonVariant}"` : ''}${pgButtonSize !== 'default' ? ` size="${pgButtonSize}"` : ''}${pgButtonDisabled ? ' disabled' : ''}>Deploy release</Button>`
      : playgroundTab === 'badge'
        ? `<Badge variant="${pgBadgeVariant}"${pgBadgeDot ? ' dot' : ''}>Mint token</Badge>`
        : `<Input${pgInputSize !== 'default' ? ` size="${pgInputSize}"` : ''}${pgInputFont !== 'sans' ? ` font="${pgInputFont}"` : ''}${pgInputInvalid ? ' aria-invalid={true}' : ''}${pgInputDisabled ? ' disabled' : ''} value="${pgInputValue}" />`

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`Copied ${label}`, {
        description: 'Ready to paste into your editor or coding agent prompt.',
      })
    } catch {
      toast.error('Clipboard unavailable', {
        description: 'Copy permission was blocked by the current browser context.',
      })
    }
  }

  const homeLinkClass =
    'inline-flex items-center gap-1.5 text-xs font-mono tracking-[0.04em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
  const homeLinkChildren = (
    <>
      <ArrowLeftIcon />
      <span>Starter</span>
    </>
  )
  const homeLinkNode = renderHomeLink ? (
    renderHomeLink({ className: homeLinkClass, children: homeLinkChildren })
  ) : (
    <a href="/" className={homeLinkClass}>
      {homeLinkChildren}
    </a>
  )

  return (
    <TooltipProvider>
      <div className="min-h-svh bg-background text-foreground">
        <a href="#mint-content" className={styles.skipLink}>
          Skip to content
        </a>

        <header className="sticky top-0 z-30 border-b border-border bg-background/88 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8 sm:py-3.5">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
              <a
                href="#mint-top"
                aria-label="Mint Design System top"
                className="inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-2.5"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-card font-mono text-xs font-semibold text-foreground shadow-control"
                >
                  m/
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-xs font-semibold tracking-[0.12em] uppercase">Mint</span>
                  <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                    Design System
                  </span>
                </span>
              </a>
              <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />
              {homeLinkNode}
            </div>

            <nav aria-label="Mint sections" className="flex shrink-0 items-center gap-1.5 sm:gap-5">
              <a
                href="#foundations"
                className="hidden text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:inline-flex"
              >
                Foundations
              </a>
              <a
                href="#playground"
                className="hidden text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:inline-flex"
              >
                Playground
              </a>
              <a
                href="#primitives"
                className="hidden text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:inline-flex"
              >
                Primitives
              </a>
              <a
                href="#contract"
                className="hidden text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:inline-flex"
              >
                Contract
              </a>

              <Button
                id="copy-agent-spec"
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void copyText(AGENT_SPEC_MARKDOWN, 'Mint agent spec')}
              >
                <CopyIcon />
                <span>Copy spec</span>
              </Button>

              <Button
                id="toggle-color-scheme"
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleColorScheme}
              >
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
          </div>
        </header>

        <main id="mint-content" className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Lead Overview — Open Editorial Canvas */}
          <section
            id="mint-top"
            aria-labelledby="mint-heading"
            className={`${styles.enter} border-b border-border py-14 sm:py-20`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Owned Base UI · Tailwind CSS v4 · Native light-dark()
              </p>
              <Badge variant="brand" dot>
                14 primitives + ErrorBoundary
              </Badge>
            </div>

            <h1 id="mint-heading" className={`${styles.displayTitle} mt-6 max-w-[18ch]`}>
              Quiet tokens.
              <em className={styles.displayAccent}>Tactile primitives.</em>
            </h1>

            <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-pretty text-muted-foreground">
              Mint lives directly in your repository under{' '}
              <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
                src/components/ui/
              </code>
              . Base UI owns focus, keyboard navigation, and ARIA state; semantic CSS variables own
              every color, shadow, and radius; Oxlint{' '}
              <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
                ds/no-restyle
              </code>{' '}
              keeps call sites clean.
            </p>

            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-border pt-7 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                  Primitives
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight">14 owned files</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                  Color Scheme
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight">CSS light-dark()</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                  Elevation
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight">5 tactile tiers</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                  Lint Contract
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight">ds/no-restyle</dd>
              </div>
            </dl>
          </section>

          {/* 01 / FOUNDATIONS — Zero Nested Cards */}
          <section
            id="foundations"
            aria-labelledby="foundations-heading"
            className="border-b border-border py-14 sm:py-20"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  01 / Foundations
                </p>
                <h2 id="foundations-heading" className={`${styles.sectionTitle} mt-2.5`}>
                  Surface hierarchy, separated brand ink, and live seed tokens.
                </h2>
              </div>
              {isCustomSeed && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setBrandId('mint')
                    setRadius('0.625rem')
                  }}
                >
                  Reset default Mint seed
                </Button>
              )}
            </div>

            {/* Flat Two-Column Editorial Split (divided by 1px hairline, no outer cards) */}
            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
              {/* Left: Flat Surface Swatch Strip + Semantic Ink Rows */}
              <div className="space-y-8 lg:col-span-7 lg:pr-10">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
                    4-Step Surface Ladder
                  </p>
                  {/* Single hairline-divided strip — zero concentric boxes */}
                  <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
                    {SURFACES.map((surface) => (
                      <div
                        key={surface.name}
                        className={`flex min-h-26 flex-col justify-between p-3.5 ${surface.surfaceClass}`}
                      >
                        <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                          <span>{surface.step}</span>
                          <span>{surface.token}</span>
                        </div>
                        <div className="mt-4">
                          <p className="font-mono text-xs font-medium">{surface.name}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">{surface.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
                    Separated CTA Ink &amp; Brand Accents
                  </p>
                  <div className="mt-3 divide-y divide-border border-y border-border">
                    {SEMANTIC_SWATCHES.map((item) => (
                      <div key={item.name} className="flex items-center gap-3.5 py-3.5">
                        <span
                          aria-hidden="true"
                          className={`grid size-8 shrink-0 place-items-center rounded-md font-mono text-[11px] font-semibold ${item.swatchClass}`}
                        >
                          Aa
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                            <p className="text-xs font-semibold">{item.name}</p>
                            <code className="font-mono text-[11px] text-muted-foreground">
                              {item.token}
                            </code>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">{item.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Live Brand Seed Customizer (open column on lg:border-l, no outer Card) */}
              <div className="space-y-6 border-t border-border pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                <div>
                  <h3 className="text-sm font-semibold tracking-tight">
                    Live Brand Seed (createTheme)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Swap <code className="font-mono text-foreground">--brand</code> and{' '}
                    <code className="font-mono text-foreground">--radius</code> live across the page
                    while <code className="font-mono text-foreground">--primary</code> ink CTAs stay
                    unchanged.
                  </p>
                </div>

                <div>
                  <p className="mb-2.5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                    Accent Palette
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BRAND_PRESETS.map((preset) => {
                      const active = preset.id === brandId
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBrandId(preset.id)}
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                            active
                              ? 'border-ring bg-brand-soft text-brand-text'
                              : 'border-border bg-card text-foreground hover:bg-muted/60'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: preset.swatch }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                    Base Radius
                  </p>
                  <RadioGroup
                    aria-label="Theme radius"
                    orientation="horizontal"
                    value={radius}
                    onValueChange={(value) => setRadius(String(value))}
                  >
                    {RADIUS_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground"
                      >
                        <RadioGroupItem value={opt.value} />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      themeToCss(createTheme(seed))
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => void copyText(generatedThemeCss, 'theme CSS')}
                    >
                      Copy CSS
                    </Button>
                  </div>
                  <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-foreground">
                    <code>{generatedThemeCss}</code>
                  </pre>
                </div>
              </div>
            </div>

            {/* 5-Level Elevation Strip — Each tile sits directly on page ground (1 contour only!) */}
            <div className="mt-12 border-t border-border pt-8">
              <p className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
                5-Tier Tactile Elevation (cast directly on page ground)
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {ELEVATIONS.map((tier) => (
                  <div key={tier.name} className="space-y-2">
                    <div className={`rounded-lg px-4 py-5 ${tier.className}`}>
                      <p className="font-mono text-xs font-medium">{tier.name}</p>
                      <p className="mt-1 text-[11px] opacity-80">{tier.role}</p>
                    </div>
                    <code className="block font-mono text-[11px] text-muted-foreground">
                      {tier.token}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 02 / INTERACTIVE PLAYGROUND — Single Frame with Flat Hairline Bands */}
          <section
            id="playground"
            aria-labelledby="playground-heading"
            className="border-b border-border py-14 sm:py-20"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  02 / Playground
                </p>
                <h2 id="playground-heading" className={`${styles.sectionTitle} mt-2.5`}>
                  Inspect variants through props, never ad-hoc class overrides.
                </h2>
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                Live preview + synced JSX output
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
                <Tabs
                  value={playgroundTab}
                  onValueChange={(value) => setPlaygroundTab(String(value))}
                >
                  <TabsList aria-label="Playground primitive">
                    <TabsTrigger value="button">Button</TabsTrigger>
                    <TabsTrigger value="badge">Badge</TabsTrigger>
                    <TabsTrigger value="input">Input</TabsTrigger>
                  </TabsList>
                </Tabs>
                <span className="font-mono text-[11px] text-muted-foreground">
                  ds/no-restyle compliant
                </span>
              </div>

              {/* Dotted Live Canvas */}
              <div
                className={`${styles.dottedStage} grid min-h-44 place-items-center border-b border-border p-8`}
              >
                {playgroundTab === 'button' && (
                  <Button
                    type="button"
                    variant={pgButtonVariant}
                    size={pgButtonSize}
                    disabled={pgButtonDisabled}
                    onClick={() =>
                      toast('Action dispatched', {
                        description: `Button variant="${pgButtonVariant}" size="${pgButtonSize}"`,
                      })
                    }
                  >
                    Deploy release
                  </Button>
                )}

                {playgroundTab === 'badge' && (
                  <Badge variant={pgBadgeVariant} dot={pgBadgeDot}>
                    Mint token
                  </Badge>
                )}

                {playgroundTab === 'input' && (
                  <div className="w-full max-w-xs">
                    <Input
                      aria-label="Playground input preview"
                      size={pgInputSize}
                      font={pgInputFont}
                      aria-invalid={pgInputInvalid}
                      disabled={pgInputDisabled}
                      value={pgInputValue}
                      onChange={(event) => setPgInputValue(event.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Attached Flat Controls (no inner boxes around switches) */}
              <div className="border-b border-border bg-card px-4 py-4 sm:px-6">
                {playgroundTab === 'button' && (
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-muted-foreground">variant</span>
                      <div className="w-40">
                        <Select
                          value={pgButtonVariant}
                          onValueChange={(val) => {
                            if (val) setPgButtonVariant(val as ButtonVariant)
                          }}
                        >
                          <SelectTrigger aria-label="Button variant" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BUTTON_VARIANTS.map((item) => (
                              <SelectItem key={item} value={item}>
                                {item}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-muted-foreground">size</span>
                      <RadioGroup
                        aria-label="Button size"
                        orientation="horizontal"
                        value={pgButtonSize}
                        onValueChange={(val) => setPgButtonSize(val as ButtonSize)}
                      >
                        {BUTTON_SIZES.map((item) => (
                          <label
                            key={item}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs"
                          >
                            <RadioGroupItem value={item} />
                            <span>{item}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs">
                      <span className="font-mono text-muted-foreground">disabled</span>
                      <Switch
                        size="sm"
                        checked={pgButtonDisabled}
                        onCheckedChange={setPgButtonDisabled}
                      />
                    </label>
                  </div>
                )}

                {playgroundTab === 'badge' && (
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-muted-foreground">variant</span>
                      <div className="w-40">
                        <Select
                          value={pgBadgeVariant}
                          onValueChange={(val) => {
                            if (val) setPgBadgeVariant(val as BadgeVariant)
                          }}
                        >
                          <SelectTrigger aria-label="Badge variant" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BADGE_VARIANTS.map((item) => (
                              <SelectItem key={item} value={item}>
                                {item}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs">
                      <span className="font-mono text-muted-foreground">dot indicator</span>
                      <Switch size="sm" checked={pgBadgeDot} onCheckedChange={setPgBadgeDot} />
                    </label>
                  </div>
                )}

                {playgroundTab === 'input' && (
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-muted-foreground">size</span>
                      <RadioGroup
                        aria-label="Input size"
                        orientation="horizontal"
                        value={pgInputSize}
                        onValueChange={(val) => setPgInputSize(val as InputSize)}
                      >
                        {INPUT_SIZES.map((item) => (
                          <label
                            key={item}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs"
                          >
                            <RadioGroupItem value={item} />
                            <span>{item}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-muted-foreground">font</span>
                      <RadioGroup
                        aria-label="Input font"
                        orientation="horizontal"
                        value={pgInputFont}
                        onValueChange={(val) => setPgInputFont(val as InputFont)}
                      >
                        {INPUT_FONTS.map((item) => (
                          <label
                            key={item}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs"
                          >
                            <RadioGroupItem value={item} />
                            <span>{item}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs">
                      <span className="font-mono text-muted-foreground">aria-invalid</span>
                      <Switch
                        size="sm"
                        checked={pgInputInvalid}
                        onCheckedChange={setPgInputInvalid}
                      />
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs">
                      <span className="font-mono text-muted-foreground">disabled</span>
                      <Switch
                        size="sm"
                        checked={pgInputDisabled}
                        onCheckedChange={setPgInputDisabled}
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Attached Live JSX Snippet */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/35 px-4 py-2.5 sm:px-6">
                <code className="block max-w-full min-w-0 overflow-x-auto font-mono text-xs text-foreground">
                  {playgroundSnippet}
                </code>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void copyText(playgroundSnippet, 'JSX snippet')}
                >
                  Copy JSX
                </Button>
              </div>
            </div>
          </section>

          {/* 03 / 14 OWNED PRIMITIVES — Editorial Rows Divided by Hairlines (Not Cards Wrapping Cards) */}
          <section
            id="primitives"
            aria-labelledby="primitives-heading"
            className="border-b border-border py-14 sm:py-20"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  03 / Primitives
                </p>
                <h2 id="primitives-heading" className={`${styles.sectionTitle} mt-2.5`}>
                  Every primitive interactive, keyboard-accessible, and portaled cleanly.
                </h2>
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                src/components/ui/* · @base-ui/react
              </p>
            </div>

            <div className="mt-10 divide-y divide-border border-t border-border">
              {/* Row 1: Actions, Badges, Toasts & Tooltips */}
              <div className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    01 · Actions &amp; Feedback
                  </p>
                  <h3 className="mt-1 text-base font-semibold tracking-tight">
                    Button, Badge, Toast &amp; Tooltip
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Primary ink buttons, 6 semantic status badges, stacked swipeable toasts, and
                    delayed focus-safe tooltips.
                  </p>
                </div>

                <div className="space-y-6 lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" variant="default">
                      Primary
                    </Button>
                    <Button type="button" variant="secondary">
                      Secondary
                    </Button>
                    <Button type="button" variant="outline">
                      Outline
                    </Button>
                    <Button type="button" variant="ghost">
                      Ghost
                    </Button>
                    <Button type="button" variant="destructive">
                      Destructive
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">Default</Badge>
                    <Badge variant="brand" dot>
                      Brand
                    </Badge>
                    <Badge variant="secondary">Secondary</Badge>
                    <Badge variant="outline">Outline</Badge>
                    <Badge variant="success" dot>
                      Healthy
                    </Badge>
                    <Badge variant="destructive" dot>
                      Degraded
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toast.success('Release promoted', {
                          description: `${releaseTag} is now serving traffic in ${region}.`,
                          action: {
                            label: 'Undo',
                            onClick: () => toast('Rollback queued'),
                          },
                        })
                      }
                    >
                      Trigger toast
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        toast.error('Lint check blocked', {
                          description: 'Found bg-emerald-500 on <Button> outside ui/.',
                        })
                      }
                    >
                      Error tone
                    </Button>

                    <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />

                    <Tooltip>
                      <TooltipTrigger render={<Button type="button" variant="outline" size="sm" />}>
                        Hover top
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        Crisp primary ink tooltip with 240ms group delay
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger
                        render={<Button type="button" variant="secondary" size="sm" />}
                      >
                        Hover bottom
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        Portaled above clipping containers
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </div>

              {/* Row 2: Form Controls & Selection */}
              <div className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    02 · Forms &amp; Selection
                  </p>
                  <h3 className="mt-1 text-base font-semibold tracking-tight">
                    Input, Select, Checkbox, RadioGroup &amp; Switch
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Inset input wells, portaled select menus, indeterminate parent checkboxes, and
                    brand-accented switches.
                  </p>
                </div>

                <div className="space-y-6 lg:col-span-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="release-tag-input" className="block text-xs font-medium">
                        Release tag
                      </label>
                      <Input
                        id="release-tag-input"
                        font="mono"
                        value={releaseTag}
                        onChange={(event) => setReleaseTag(event.target.value)}
                        placeholder="v0.13.0"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-medium">Target region</span>
                      <Select
                        items={REGION_ITEMS}
                        value={region}
                        onValueChange={(val) => {
                          if (val) setRegion(val)
                        }}
                      >
                        <SelectTrigger aria-label="Target region">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectGroupLabel>Edge Regions</SelectGroupLabel>
                            <SelectItem value="ap-northeast-1">Tokyo (ap-northeast-1)</SelectItem>
                            <SelectItem value="eu-central-1">Frankfurt (eu-central-1)</SelectItem>
                            <SelectSeparator />
                            <SelectItem value="us-east-1">Virginia (us-east-1)</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    <div className="space-y-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                        <Checkbox
                          checked={allChecked}
                          indeterminate={parentIndeterminate}
                          onCheckedChange={(checked) =>
                            setChecks({
                              types: checked,
                              boundaries: checked,
                              e2e: checked,
                            })
                          }
                        />
                        <span>Verification gates</span>
                      </label>

                      <div className="ml-5 flex flex-col gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                          <Checkbox
                            checked={checks.types}
                            onCheckedChange={(checked) =>
                              setChecks((prev) => ({ ...prev, types: checked }))
                            }
                          />
                          <span>Typecheck clean</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                          <Checkbox
                            checked={checks.boundaries}
                            onCheckedChange={(checked) =>
                              setChecks((prev) => ({ ...prev, boundaries: checked }))
                            }
                          />
                          <span>Oxlint ds/no-restyle</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                          <Checkbox
                            checked={checks.e2e}
                            onCheckedChange={(checked) =>
                              setChecks((prev) => ({ ...prev, e2e: checked }))
                            }
                          />
                          <span>Playwright smoke</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-medium">Rollout strategy</p>
                      <RadioGroup
                        aria-label="Rollout strategy"
                        value={rolloutMode}
                        onValueChange={(val) => setRolloutMode(String(val))}
                      >
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                          <RadioGroupItem value="canary" />
                          <span>Canary (10% traffic)</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                          <RadioGroupItem value="rolling" />
                          <span>Rolling batch</span>
                        </label>
                      </RadioGroup>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-medium">Runtime flags</p>
                      <label className="flex cursor-pointer items-center justify-between gap-2 text-xs">
                        <span className="text-muted-foreground">Strict Oxlint</span>
                        <Switch size="sm" checked={strictLint} onCheckedChange={setStrictLint} />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between gap-2 text-xs">
                        <span className="text-muted-foreground">Native light-dark()</span>
                        <Switch checked={zeroRuntimeTheme} onCheckedChange={setZeroRuntimeTheme} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Overlays & Animated Tabs */}
              <div className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    03 · Overlays &amp; Disclosure
                  </p>
                  <h3 className="mt-1 text-base font-semibold tracking-tight">
                    Dialog, Menu, Popover &amp; Tabs
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Focus-trapped modals, collision-aware menus and popovers, and CSS-animated tab
                    indicators.
                  </p>
                </div>

                <div className="space-y-6 lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger render={<Button type="button" variant="default" size="sm" />}>
                        Open Dialog
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Publish release {releaseTag}</DialogTitle>
                          <DialogDescription>
                            Focus traps automatically and restores to the trigger on Escape or
                            backdrop click.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogBody className="space-y-3">
                          <label
                            htmlFor="dialog-release-tag"
                            className="block text-xs font-medium text-foreground"
                          >
                            Confirm tag name
                          </label>
                          <Input
                            id="dialog-release-tag"
                            font="mono"
                            value={releaseTag}
                            onChange={(event) => setReleaseTag(event.target.value)}
                          />
                        </DialogBody>
                        <DialogFooter>
                          <DialogClose
                            render={<Button type="button" variant="outline" size="sm" />}
                          >
                            Cancel
                          </DialogClose>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setDialogOpen(false)
                              toast.success(`Scheduled ${releaseTag} rollout`)
                            }}
                          >
                            Confirm rollout
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Menu>
                      <MenuTrigger render={<Button type="button" variant="outline" size="sm" />}>
                        Actions Menu
                      </MenuTrigger>
                      <MenuContent align="start">
                        <MenuGroup>
                          <MenuGroupLabel>Workspace</MenuGroupLabel>
                          <MenuItem onClick={() => void copyText(AGENT_SPEC_MARKDOWN, 'spec')}>
                            <span>Copy agent spec</span>
                            <MenuShortcut>⌘C</MenuShortcut>
                          </MenuItem>
                          <MenuItem onClick={toggleColorScheme}>
                            <span>Toggle color scheme</span>
                            <MenuShortcut>⌘D</MenuShortcut>
                          </MenuItem>
                        </MenuGroup>
                        <MenuSeparator />
                        <MenuItem
                          variant="destructive"
                          onClick={() => {
                            setBrandId('mint')
                            setRadius('0.625rem')
                            toast('Reset live seed to default Mint')
                          }}
                        >
                          <span>Reset theme overrides</span>
                        </MenuItem>
                      </MenuContent>
                    </Menu>

                    <Popover>
                      <PopoverTrigger
                        render={<Button type="button" variant="secondary" size="sm" />}
                      >
                        Inspect Popover
                      </PopoverTrigger>
                      <PopoverContent align="start">
                        <PopoverHeader>
                          <PopoverTitle>Active Runtime Snapshot</PopoverTitle>
                          <PopoverDescription>
                            Portaled with anchored collision avoidance and Escape dismissal.
                          </PopoverDescription>
                        </PopoverHeader>
                        <dl className="space-y-1.5 border-y border-border py-2.5 font-mono text-xs">
                          <div className="flex justify-between">
                            <dt className="text-muted-foreground">Brand</dt>
                            <dd>{activePreset.label}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-muted-foreground">Region</dt>
                            <dd>{region}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-muted-foreground">Strategy</dt>
                            <dd>{rolloutMode}</dd>
                          </div>
                        </dl>
                        <div className="mt-3 flex justify-end">
                          <PopoverClose
                            render={<Button type="button" variant="outline" size="sm" />}
                          >
                            Done
                          </PopoverClose>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <Tabs defaultValue="ownership">
                    <TabsList variant="underline" aria-label="Architecture notes">
                      <TabsTrigger value="ownership">Ownership</TabsTrigger>
                      <TabsTrigger value="portals">Portals</TabsTrigger>
                      <TabsTrigger value="theming">Theming</TabsTrigger>
                    </TabsList>
                    <TabsContent
                      value="ownership"
                      className="pt-1 text-xs leading-relaxed text-muted-foreground"
                    >
                      Every file in{' '}
                      <code className="font-mono text-foreground">src/components/ui/</code> is yours
                      to edit directly—no opaque wrapper package between your product and Base UI.
                    </TabsContent>
                    <TabsContent
                      value="portals"
                      className="pt-1 text-xs leading-relaxed text-muted-foreground"
                    >
                      Dialogs, Menus, Popovers, Selects, Tooltips, and Toasts share unified CSS
                      entry transitions in{' '}
                      <code className="font-mono text-foreground">overlay.module.css</code>.
                    </TabsContent>
                    <TabsContent
                      value="theming"
                      className="pt-1 text-xs leading-relaxed text-muted-foreground"
                    >
                      Native CSS <code className="font-mono text-foreground">light-dark()</code>{' '}
                      switches tokens instantaneously from{' '}
                      <code className="font-mono text-foreground">
                        &lt;meta name=&quot;color-scheme&quot;&gt;
                      </code>{' '}
                      without JS class flashes.
                    </TabsContent>
                  </Tabs>
                </div>
              </div>

              {/* Row 4: Standalone Card Specimen + ErrorBoundary Isolation (1 Card Only, No Inner Card!) */}
              <div className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    04 · Surface &amp; Resilience
                  </p>
                  <h3 className="mt-1 text-base font-semibold tracking-tight">
                    Card &amp; Local ErrorBoundary
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Single-level surface container paired with{' '}
                    <code className="font-mono text-foreground">resetKey</code> error isolation so
                    widget crashes never tear down the page.
                  </p>
                </div>

                <div className="lg:col-span-8">
                  <Card size="sm">
                    <CardHeader>
                      <CardTitle>Isolated Widget Subtree</CardTitle>
                      <CardDescription>
                        Simulate a render exception inside this card and recover locally.
                      </CardDescription>
                      <CardAction>
                        <Badge variant="outline">resetKey: {boundaryResetKey}</Badge>
                      </CardAction>
                    </CardHeader>

                    <CardContent>
                      <ErrorBoundary
                        resetKey={boundaryResetKey}
                        fallback={({ error, reset }) => (
                          <div
                            role="alert"
                            className="flex flex-wrap items-center justify-between gap-3 py-1 text-xs"
                          >
                            <div className="space-y-0.5">
                              <p className="font-medium text-destructive">Subtree caught fault</p>
                              <p className="text-muted-foreground">{error.message}</p>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setShouldCrash(false)
                                reset()
                              }}
                            >
                              Recover subtree
                            </Button>
                          </div>
                        )}
                      >
                        <FaultyPreview shouldThrow={shouldCrash} />
                      </ErrorBoundary>
                    </CardContent>

                    <CardFooter>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        src/components/ui/ErrorBoundary.tsx
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={shouldCrash}
                          onClick={() => setShouldCrash(true)}
                        >
                          Simulate fault
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShouldCrash(false)
                            setBoundaryResetKey((prev) => prev + 1)
                          }}
                        >
                          Bump resetKey
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                </div>
              </div>
            </div>
          </section>

          {/* 04 / AGENT & LINT CONTRACT — Open Hairline Table, Zero Box-Around-Box */}
          <section id="contract" aria-labelledby="contract-heading" className="py-14 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  04 / Agent &amp; Lint Contract
                </p>
                <h2 id="contract-heading" className={`${styles.sectionTitle} mt-2.5`}>
                  Machine-checked rules that keep humans and AI agents aligned.
                </h2>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copyText(AGENT_SPEC_MARKDOWN, 'Mint agent spec')}
              >
                <CopyIcon />
                <span>Copy Markdown for AI</span>
              </Button>
            </div>

            <div className="mt-8 overflow-x-auto border-y border-border">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                    <th className="py-3 pr-5 font-medium">Target</th>
                    <th className="px-5 py-3 font-medium">className accepts</th>
                    <th className="py-3 pl-5 font-medium">Change appearance with</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {CONTRACT_ROWS.map((row) => (
                    <tr key={row.target}>
                      <td className="py-3.5 pr-5 align-top font-mono text-[11px] font-medium text-foreground">
                        {row.target}
                      </td>
                      <td className="px-5 py-3.5 align-top leading-relaxed text-muted-foreground">
                        {row.allowed}
                      </td>
                      <td className="py-3.5 pl-5 align-top leading-relaxed text-muted-foreground">
                        {row.customize}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-5 text-xs text-muted-foreground">
              Ready to build your product? This showcase is isolated in{' '}
              <code className="font-mono text-foreground">src/features/mint/</code>—delete that
              folder and the <code className="font-mono text-foreground">/mint</code> route entry
              anytime, then run <code className="font-mono text-foreground">pnpm check</code>.
            </p>
          </section>
        </main>

        {/* Open Architectural Blueprint Footer (No Inner Card Wrapper) */}
        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-medium tracking-[0.12em] uppercase">
                Mint · Precision Grid 16 &times; 16
              </p>
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                Crisp ink primary actions, cool mint focus geometry, and zero external style
                runtime.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 font-mono text-[11px] text-muted-foreground">
                <span>Scale 16:1</span>
                <span>Radius 0.625rem</span>
                <span>Axis 45&deg;</span>
                <span>Stroke 1px hairline</span>
              </div>
            </div>

            <MintBlueprintMark />
          </div>
        </footer>
      </div>
    </TooltipProvider>
  )
}

function MintBlueprintMark() {
  return (
    <svg
      viewBox="0 0 180 88"
      fill="none"
      className="h-20 w-44 shrink-0 text-muted-foreground"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="178"
        height="86"
        rx="8"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeDasharray="3 3"
      />
      <line x1="1" y1="44" x2="179" y2="44" stroke="currentColor" strokeOpacity="0.16" />
      <line x1="90" y1="1" x2="90" y2="87" stroke="currentColor" strokeOpacity="0.16" />
      <circle cx="90" cy="44" r="28" stroke="currentColor" strokeOpacity="0.28" />
      <circle cx="90" cy="44" r="16" stroke="currentColor" strokeOpacity="0.22" />
      <path
        d="M72 56C72 38 84 26 108 26C108 44 96 56 72 56Z"
        stroke="var(--brand)"
        strokeWidth="1.6"
        fill="var(--brand-soft)"
      />
      <line x1="72" y1="56" x2="108" y2="26" stroke="var(--brand)" strokeWidth="1.1" />
      <circle cx="72" cy="56" r="2.2" fill="var(--brand)" />
      <circle cx="108" cy="26" r="2.2" fill="var(--brand)" />
    </svg>
  )
}

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <path
        d="M12.5 8h-9M7 4.5 3.5 8 7 11.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <rect
        x="5.5"
        y="5.5"
        width="7.5"
        height="7.5"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M3.5 10.5H3A1.5 1.5 0 0 1 1.5 9V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5"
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
        d="M13.5 9.8A5.8 5.8 0 0 1 6.2 2.5a5.8 5.8 0 1 0 7.3 7.3Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <circle cx="8" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.58 3.58l1.06 1.06M11.36 11.36l1.06 1.06M12.42 3.58l-1.06 1.06M4.64 11.36l-1.06 1.06"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  )
}
