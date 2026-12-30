import { useEffect, useRef } from 'react'

import './popupFocus.module.css'

type Change = { trigger?: Element; event: Event; isCanceled: boolean }

// Returning focus after a pointer selection can inherit the opener's previous
// keyboard ring. Keep Base UI's focus target and hide only that return.
export function usePopupFocus<Details extends Change>(
  onOpenChange?: (open: boolean, details: Details) => void,
) {
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  return (open: boolean, details: Details) => {
    onOpenChange?.(open, details)
    if (details.isCanceled) return
    pending.current?.abort()
    const { trigger, event } = details
    if (open || !trigger || !(event instanceof MouseEvent) || !event.detail) return

    const controller = new AbortController()
    pending.current = controller
    const { signal } = controller
    const clear = () => controller.abort()
    trigger.setAttribute('data-popup-pointer-return', '')
    signal.addEventListener('abort', () => trigger.removeAttribute('data-popup-pointer-return'))
    trigger.addEventListener('blur', clear, { signal })
    trigger.ownerDocument.addEventListener('keydown', clear, { signal, capture: true })
  }
}
