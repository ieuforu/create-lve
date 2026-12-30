# Mint behavior comparison

Run from the repository root with the template dependencies installed.
The SDK has a separate install so its React, styles and primitives cannot leak into Mint.

```sh
pnpm --dir template-react install
pnpm --dir template-react exec playwright install chromium webkit
npm install --prefix test/parity --ignore-scripts --package-lock=false
pnpm test:parity --out=/tmp/mint-parity.json
pnpm test:parity select dates --engine=webkit
```

Each case runs the same interactions on two separate local production builds in fresh headless pages. Fixtures adapt component APIs and accessible locators. The runner compares the complete recorded outcome, including focus or callback order when captured. One difference fails the entire case. Each engine must match at least 90% of the selected cases and any execution error fails the run. A subset run only scores that subset.

The JSON output includes both observations and the SDK version. To compare a snapshot with the same tests, set `PARITY_SOURCE` to its absolute `src` directory with template dependencies resolvable from there. `PARITY_REFERENCE` can point to an already installed reference `node_modules`. The runner requires version 0.2.2.

This measures the tested flows, not pixel similarity or the whole SDK. Touch uses a 390 × 844 browser viewport. Clipboard writes, paste and composition events use test doubles. Hardware keyboards, native IME UI, screen readers and physical phones need separate testing.
