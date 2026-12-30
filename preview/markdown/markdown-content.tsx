import { useEffect, useRef, useState, type ReactNode } from 'react'
import ReactMarkdown, {
  defaultUrlTransform,
  type Components,
  type UrlTransform,
} from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import { CodeBlock } from '#/components/ui/code-block'
import { TextLink } from '#/components/ui/text-link'
import { typography } from '#/components/ui/typography'
import { cn } from '#/lib/utils'
import type { MarkdownProps } from './markdown'

const urlTransform: UrlTransform = (url, key) => {
  if (key !== 'href') return
  const href = defaultUrlTransform(url.trim())
  if (!href || href.startsWith('//') || href.includes('\\')) return
  // Keep relative hrefs relative. Use a fixed base for identical SSR and client validation.
  try {
    const parsed = new URL(href, 'https://example.invalid/')
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) return
    return href
  } catch {
    return
  }
}

function block(copyable: boolean): Components['pre'] {
  return function FencedCode({ node, children }) {
    const code = node?.children[0]
    if (code?.type !== 'element' || code.tagName !== 'code') return <pre>{children}</pre>
    const text = code.children[0]
    const language = String(code.properties.className ?? '').match(/language-([^,\s]+)/)?.[1]
    // mdast adds one terminator. Preserve any intentional blank lines.
    const source = text?.type === 'text' ? text.value.replace(/\n$/, '') : ''
    return (
      <CodeBlock language={language} copyable={copyable}>
        {source}
      </CodeBlock>
    )
  }
}

function MarkdownTable({ children }: { children?: ReactNode }) {
  const region = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)
  useEffect(() => {
    const host = region.current
    if (!host || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setScrollable(host.scrollWidth > host.clientWidth))
    observer.observe(host)
    if (host.firstElementChild) observer.observe(host.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={region}
      role={scrollable ? 'region' : undefined}
      aria-label={scrollable ? 'Table' : undefined}
      tabIndex={scrollable ? 0 : undefined}
      className="max-w-full overflow-x-auto rounded-xs focus-visible:outline-2 focus-visible:outline-ring"
    >
      <table className="w-full text-start text-sm/6 [&_td]:px-2 [&_td]:py-2.5 [&_th]:px-2 [&_th]:py-2 [&_th]:text-start [&_th]:font-semibold [&_tr]:border-b [&_tr]:border-border [&_tbody_tr:last-child]:border-0 [&_tr>:is(td,th)]:min-w-24 [&_tr>:first-child]:ps-0 [&_tr>:last-child]:pe-0">
        {children}
      </table>
    </div>
  )
}

const components: Components = {
  a({ node: _node, href, children, ...props }) {
    return href ? (
      <TextLink href={href} {...props}>
        {children}
      </TextLink>
    ) : (
      <>{children}</>
    )
  },
  img: ({ alt }) => <>{alt}</>,
  pre: block(true),
  code: ({ children }) => (
    <code className="rounded-sm bg-muted px-1 py-px font-mono text-sm font-medium inset-ring inset-ring-border">
      {children}
    </code>
  ),
  h1: ({ children }) => (
    <h1 className={cn(typography.heading, 'text-[1.75rem]/8.5 tracking-tight')}>{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className={cn(typography.heading, 'not-first:mt-8 tracking-tight')}>{children}</h2>
  ),
  h3: ({ children }) => <h3 className={typography.title}>{children}</h3>,
  blockquote: ({ children }) => (
    <blockquote className="space-y-2 border-s-4 border-border ps-5 text-muted-foreground">
      {children}
    </blockquote>
  ),
  table: MarkdownTable,
}
const readOnly = { ...components, pre: block(false) }

export default function MarkdownContent({
  children,
  breakNewLines,
  copyableCodeBlocks = true,
}: MarkdownProps) {
  return (
    <div className="space-y-4 [&_h4]:font-semibold [&_h5]:font-semibold [&_hr]:my-8 [&_hr]:border-border [&_li]:my-1 [&_li]:ps-1 [&_ol]:list-decimal [&_ol]:ps-6 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:ps-6 [&_.task-list-item]:list-none [&_.task-list-item>input]:me-1 [&_.task-list-item>input]:accent-primary">
      <ReactMarkdown
        skipHtml
        remarkPlugins={[
          [remarkGfm, { singleTilde: false }],
          ...(breakNewLines ? [remarkBreaks] : []),
        ]}
        components={copyableCodeBlocks ? components : readOnly}
        urlTransform={urlTransform}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
