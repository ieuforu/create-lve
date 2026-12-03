// Registers @testing-library/jest-dom's matchers (toHaveTextContent etc.)
// with vitest's expect, including their types.
import '@testing-library/jest-dom/vitest'

// jsdom has no media queries. Use the desktop presentation for popup interaction tests.
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (media: string): MediaQueryList =>
      Object.assign(new EventTarget(), {
        media,
        matches: false,
        onchange: null,
        addListener() {},
        removeListener() {},
      }),
  })
}

Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

if (typeof globalThis.CSS === 'undefined') {
  Object.defineProperty(globalThis, 'CSS', {
    configurable: true,
    value: { supports: () => false },
  })
} else if (typeof globalThis.CSS.supports !== 'function') {
  Object.defineProperty(globalThis.CSS, 'supports', {
    configurable: true,
    value: () => false,
  })
}

// jsdom ships `[popover] { display: none }` without implementing showPopover()/:popover-open.
const popoverShim = document.createElement('style')
popoverShim.textContent = '[popover][data-open]:not([hidden]) { display: block !important; }'
document.head.appendChild(popoverShim)
