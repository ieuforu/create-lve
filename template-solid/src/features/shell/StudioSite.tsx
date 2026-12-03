import { Button, Icon, SiteHeader, SiteFooter, type NavLink } from '../../ui'
import type { ParentProps } from 'solid-js'
import s from './StudioHeader.module.css'
import { useTheme } from './studioData'

const pages = [
  { label: '组件库', href: '/' },
  { label: '作品集', href: '/portfolio' },
  { label: '工作台', href: '/dashboard' },
] as const satisfies readonly NavLink[]

function Brand(props: { onHome?: () => void }) {
  return (
    <a href="/" onClick={() => props.onHome?.()} class={s.brand} aria-label="Forma Studio 首页">
      <span class={s.mark} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span class={s.name} lang="en">
        Forma<span class={s.suffix}> Studio</span>
      </span>
    </a>
  )
}

function siteLinks(onHome?: () => void) {
  return pages.map((page) => (page.href === '/' ? { ...page, onNavigate: onHome } : page))
}

export function StudioSiteHeader(props: ParentProps<{ active: string; onHome?: () => void }>) {
  const { theme, toggleTheme } = useTheme()
  return (
    <SiteHeader
      brand={<Brand onHome={props.onHome} />}
      links={siteLinks(props.onHome)}
      active={props.active}
    >
      {props.children}
      <Button
        variant="secondary"
        class={s.themeToggle}
        aria-pressed={theme() === 'dark' ? 'true' : 'false'}
        aria-label={theme() === 'dark' ? '切换浅色纸面主题' : '切换墨色暗夜主题'}
        onClick={toggleTheme}
      >
        <Icon name={theme() === 'dark' ? 'sun' : 'moon'} />
        <span class={s.themeLabel}>{theme() === 'dark' ? '浅色纸面' : '墨色暗夜'}</span>
      </Button>
    </SiteHeader>
  )
}

export function StudioFooter(props: { active: string; onHome?: () => void }) {
  return (
    <SiteFooter
      brand={<Brand onHome={props.onHome} />}
      links={[...siteLinks(props.onHome), { label: '文档', href: 'https://ui-sdk.dev/docs' }]}
      active={props.active}
      credit="© Forma Studio"
    />
  )
}
