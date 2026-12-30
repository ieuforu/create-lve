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

## Three-way comparison

Add `--solid` to test the compiled Emspace client alongside the same SDK and Mint fixtures. The default two-way run has no dependency on Solid. Set `PARITY_EMSPACE` to an absolute Emspace checkout path if it is outside the sibling directory. Install its dependencies and rebuild the client after UI changes.

```sh
export PARITY_EMSPACE="$(cd ../emspace && pwd)"
pnpm --dir "$PARITY_EMSPACE" build:ui
node test/parity/run.mjs --solid --out=/tmp/three-way.json
node test/parity/run.mjs --solid --screens=/tmp/three-way-shots
```

Each result retains `pass` for Mint and adds `solidPass` for Emspace. Both compare to the SDK independently. The 90% threshold applies per requested implementation and engine. A below-target run writes observations and returns exit code 1 even when the browsers completed every interaction. Look for an `error` in the observations to distinguish execution problems from behavioral differences.

The Solid adapter uses native radio and range inputs. For custom popup interactions it uses Combobox, since native Select opens a system menu. The SelectControl checks operate on a trigger within Select. A matching result only covers the observed path. Different defaults for focus restoration, keyboard navigation or editable controls are recorded as differences.

`--screens` is a separate visual run. Use it without group names. It captures eight paired sheets per engine or six with Solid. The wide calendar uses a 900px desktop viewport. Other scenes use a 390px touch viewport. All run at 2× scale, with looping animations paused at 450 ms. The host uses each library’s surface tokens, with the same content and spacing. Screenshots do not affect scores.
