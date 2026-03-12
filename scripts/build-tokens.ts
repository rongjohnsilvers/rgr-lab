/**
 * build-tokens.ts
 *
 * Runs Style Dictionary over tokens/figma/*.json and outputs:
 *   src/tokens/generated/variables.css  — CSS custom properties (--rgr-*)
 *   src/tokens/generated/tokens.ts      — Typed TS token object
 *
 * Run: pnpm tokens:build
 */

import StyleDictionary from 'style-dictionary';

const sd = new StyleDictionary({
  source: ['tokens/figma/**/*.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'rgr',
      buildPath: 'src/tokens/generated/',
      files: [
        {
          destination: 'variables.css',
          format: 'css/variables',
          options: {
            selector: ':root',
            outputReferences: true,
          },
        },
      ],
    },
    ts: {
      transformGroup: 'js',
      buildPath: 'src/tokens/generated/',
      files: [
        {
          destination: 'tokens.ts',
          format: 'javascript/es6',
        },
      ],
    },
  },
});

await sd.buildAllPlatforms();
console.log('\nTokens built → src/tokens/generated/');
