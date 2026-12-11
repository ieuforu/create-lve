import { describe, expect, it } from '@rstest/core'

import { createTheme, themeToCss } from '#/lib/theme'

describe('theme utilities', () => {
  it('builds brand token maps and formats CSS blocks', () => {
    const tokens = createTheme({
      brand: 'light-dark(#10b981, #18e299)',
      brandText: 'light-dark(#047857, #34f0aa)',
      radius: '0.625rem',
    })

    expect(tokens).toEqual({
      '--brand': 'light-dark(#10b981, #18e299)',
      '--brand-text': 'light-dark(#047857, #34f0aa)',
      '--radius': '0.625rem',
    })

    expect(themeToCss(tokens)).toBe(
      [
        ':root {',
        '  --brand: light-dark(#10b981, #18e299);',
        '  --brand-text: light-dark(#047857, #34f0aa);',
        '  --radius: 0.625rem;',
        '}',
      ].join('\n'),
    )
  })
})
