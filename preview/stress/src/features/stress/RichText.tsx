import type { ReactNode } from 'react'

export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let cursor = 0
  for (const match of text.matchAll(/\*\*([^*\n]+)\*\*|`([^`\n]+)`/g)) {
    const [token, bold, code] = match
    parts.push(text.slice(cursor, match.index))
    parts.push(
      bold !== undefined ? (
        <strong key={match.index} className="font-semibold">
          {bold}
        </strong>
      ) : (
        <code key={match.index} className="rounded-sm bg-foreground/5 px-1 font-mono text-sm">
          {code}
        </code>
      ),
    )
    cursor = match.index + token.length
  }
  return (
    <span className="whitespace-pre-wrap wrap-anywhere">
      {parts}
      {text.slice(cursor)}
    </span>
  )
}
