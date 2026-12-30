import {
  Component,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react'

import { cn } from '#/lib/utils'
import styles from './animate-layout.module.css'

export interface AnimateLayoutProps extends Omit<ComponentPropsWithoutRef<'div'>, 'inert'> {
  open: boolean
  /** The disclosure trigger. Used only when focus would be lost on collapse. */
  returnFocusRef?: RefObject<HTMLElement | null>
}

/**
 * Wrap content in a height transition and keep drafts mounted while closed.
 * Put padding on the children. Inert inputs still participate in form submission.
 */
export function AnimateLayout({
  open,
  returnFocusRef,
  children,
  className,
  ...props
}: AnimateLayoutProps) {
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = panel.current
    if (!open && el?.contains(el.ownerDocument.activeElement)) {
      returnFocusRef?.current?.focus({ preventScroll: true })
    }
  }, [open, returnFocusRef])

  return (
    <div {...props} ref={panel} inert={!open} className={cn(styles.panel, className)}>
      <div className={styles.content}>{children}</div>
    </div>
  )
}

export interface AnimateLayoutGroupProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'ul' | 'ol'
}

function positions(parent: HTMLElement) {
  const origin = parent.getBoundingClientRect()
  const rows = new Map<Element, { x: number; y: number }>()
  const left = origin.left - parent.scrollLeft
  const top = origin.top - parent.scrollTop
  for (const row of parent.children) {
    const rect = row.getBoundingClientRect()
    if (rect.width && rect.height) {
      rows.set(row, { x: rect.left - left, y: rect.top - top })
    }
  }
  return { height: origin.height, rows }
}

/**
 * Animate movement of stable keyed children without retaining stale or duplicate rows.
 * Render each item as a direct child in its final reading and tab order.
 */
export class AnimateLayoutGroup extends Component<AnimateLayoutGroupProps> {
  private root: HTMLElement | null = null
  private motion?: MediaQueryList
  private moves = new Set<Animation>()

  private attach = (el: HTMLElement | null) => {
    this.root = el
  }

  private stop = () => {
    for (const move of this.moves) move.cancel()
    this.moves.clear()
  }

  private track(move: Animation) {
    this.moves.add(move)
    move.onfinish = move.oncancel = () => this.moves.delete(move)
  }

  componentDidMount() {
    this.motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    this.motion?.addEventListener('change', this.stop)
  }

  componentWillUnmount() {
    this.motion?.removeEventListener('change', this.stop)
    this.stop()
  }

  // This React lifecycle runs immediately before DOM mutation. Measure the
  // painted positions, including unfinished moves, so a reversal starts there.
  getSnapshotBeforeUpdate() {
    return this.root?.animate && !this.motion?.matches ? positions(this.root) : null
  }

  componentDidUpdate(
    _previous: AnimateLayoutGroupProps,
    _state: unknown,
    before: ReturnType<typeof positions> | null,
  ) {
    const root = this.root
    if (!root || !before) return
    this.stop()
    const after = positions(root)
    const css = getComputedStyle(root)
    const time = css.getPropertyValue('--duration-indicator').trim()
    const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)
    if (!(duration > 0)) return
    const easing = css.getPropertyValue('--ease-emphasized').trim() || 'ease-out'
    // Keep following content in flow while a filter adds or removes rows.
    // No fill mode or inline height survives the animation.
    if (css.boxSizing === 'border-box' && Math.abs(before.height - after.height) >= 0.5) {
      this.track(
        root.animate(
          { height: [before.height + 'px', after.height + 'px'], overflow: ['clip', 'clip'] },
          { duration, easing },
        ),
      )
    }
    for (const [row, end] of after.rows) {
      const start = before.rows.get(row)
      if (!start) continue
      const x = start.x - end.x
      const y = start.y - end.y
      if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue
      this.track(
        row.animate(
          { translate: [`${x}px ${y}px`, '0px 0px'] },
          { duration, easing, composite: 'add' },
        ),
      )
    }
  }

  render() {
    const { as: Tag = 'div', ...props } = this.props
    return <Tag {...props} ref={this.attach} />
  }
}
