/**
 * build-tokens.ts
 *
 * Runs Style Dictionary over tokens/figma/*.json and outputs:
 *   src/tokens/generated/variables.css  — CSS custom properties (--rgr-*)
 *   src/tokens/generated/tokens.ts      — Typed TS token object
 *
 * Input format: Tokens Studio JSON exported from the Figma plugin (DTCG/W3C mode).
 * Place exported .json files in tokens/figma/ before running.
 *
 * Note: Multiple token sets (e.g. Default Light / Default Dark) share the same token
 * paths. Style Dictionary merges them into one flat dictionary — last file loaded wins.
 * This is expected for a single-theme build. To generate separate light/dark
 * stylesheets, add a second platform entry with a :root[data-theme="dark"] selector.
 *
 * Run: pnpm tokens:build
 */

import StyleDictionary from 'style-dictionary';

// Figma exports spacing, radius, shadow, and icon-size tokens as $type:"number"
// (raw unitless integers) rather than $type:"dimension". This transform adds the
// px unit so they're usable in CSS. Applies to:
//   - size/* tokens (spacing, radius, shadow, icon sizes)
//   - typography/scale/* tokens (font sizes)
StyleDictionary.registerTransform({
  name: 'rgr/size-px',
  type: 'value',
  filter: (token) => {
    const type = token.$type ?? token.type;
    if (type !== 'number') return false;
    if (typeof (token.$value ?? token.value) !== 'number') return false;
    const path = token.path ?? [];
    return path[0] === 'size' || (path[0] === 'typography' && path[1] === 'scale');
  },
  transform: (token) => `${token.$value ?? token.value}px`,
});

// Extend the built-in css transform group with our size/px fix.
StyleDictionary.registerTransformGroup({
  name: 'css/rgr',
  transforms: [
    'attribute/cti',
    'name/kebab',
    'time/seconds',
    'html/icon',
    'size/rem',
    'color/css',
    'asset/url',
    'fontFamily/css',
    'cubicBezier/css',
    'strokeStyle/css/shorthand',
    'border/css/shorthand',
    'typography/css/shorthand',
    'transition/css/shorthand',
    'shadow/css/shorthand',
    'rgr/size-px',
  ],
});

const sd = new StyleDictionary({
  // Exclude Tokens Studio metadata files — they're not token sets
  source: [
    'tokens/figma/**/*.json',
    '!tokens/figma/$metadata.json',
    '!tokens/figma/$themes.json',
  ],
  // Files use W3C DTCG format ($value / $type)
  usesDtcg: true,
  platforms: {
    css: {
      transformGroup: 'css/rgr',
      prefix: 'rgr',
      buildPath: 'src/tokens/generated/',
      files: [
        {
          destination: 'variables.css',
          format: 'css/variables',
          options: {
            selector: ':root',
            // outputReferences disabled: cross-set alias collisions (light/dark modes
            // sharing token paths) leave dangling refs that silently drop all output
            outputReferences: false,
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
