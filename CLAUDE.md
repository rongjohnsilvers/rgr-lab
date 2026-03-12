# rgr-lab — Claude Code Instructions

Design system lab: token exploration, reference components, Figma integration.
Published to GitHub Packages as `@YOUR_ORG/rgr-lab`.

## Stack

- **React 18 + TypeScript** — component implementation
- **Vite** — library build (outputs ESM + CJS)
- **Storybook 8** — component browser and docs (localhost:6006)
- **Style Dictionary 4** — token transformation (Figma JSON → CSS + TS)
- **pnpm** — package manager

## Key Commands

```bash
pnpm dev                 # Start Storybook (localhost:6006)
pnpm tokens:sync         # Pull latest Variables from Figma → tokens/figma/*.json
pnpm tokens:build        # Transform tokens → src/tokens/generated/
pnpm tokens:all          # tokens:sync + tokens:build in one step
pnpm generate <Name>     # Scaffold a new component
pnpm build               # Build the library (dist/)
pnpm build:storybook     # Build static Storybook (storybook-static/)
pnpm typecheck           # TypeScript check with no emit
```

## Token Pipeline

```
Figma Variables  →  tokens/figma/*.json  →  src/tokens/generated/
(REST API)           (committed, one          variables.css (--rgr-*)
                      file per collection)     tokens.ts     (JS values)
```

1. **Edit tokens in Figma** (Variables panel)
2. Run `pnpm tokens:sync` → writes raw DTCG JSON to `tokens/figma/`
3. Run `pnpm tokens:build` → generates `variables.css` and `tokens.ts`
4. Commit both — `tokens/figma/*.json` shows the diff, generated files ship with the package

All CSS custom properties are prefixed `--rgr-`. Examples:
| Token path              | CSS variable                   |
|-------------------------|--------------------------------|
| `color.brand.primary`   | `var(--rgr-color-brand-primary)` |
| `spacing.4`             | `var(--rgr-spacing-4)`         |
| `font.size.base`        | `var(--rgr-font-size-base)`    |
| `border.radius.md`      | `var(--rgr-border-radius-md)`  |

## Adding a New Component

Run the generator:
```bash
pnpm generate <ComponentName>
```

This creates:
- `src/components/<Name>/<Name>.tsx`
- `src/components/<Name>/<Name>.stories.tsx`
- `src/components/<Name>/index.ts`

Then **manually add** to `src/components/index.ts`:
```ts
export * from './<Name>';
```

### Component conventions

- Use `React.forwardRef` for all DOM-wrapping components
- Use CSS custom properties (`var(--rgr-*)`) for all design values — never hardcode colors, spacing, or fonts
- Export all prop types and the component itself from the barrel `index.ts`
- Set `ComponentName.displayName = 'ComponentName'`
- No CSS modules, no Tailwind — inline `React.CSSProperties` with token vars only
- All props must be typed; no `any`

### Story conventions

- `title`: `'Category/ComponentName'` — Categories: Primitives, Forms, Layout, Feedback, Navigation
- Always include: `Default`, one story per variant, state stories (Disabled, Loading, etc.), `AllVariants` render story
- Tag with `['autodocs']` for automatic docs page

## Adding a New Token

1. Add the Variable in Figma (correct collection + mode)
2. `pnpm tokens:sync` — pulls it down
3. `pnpm tokens:build` — regenerates CSS + TS
4. Use it in components as `var(--rgr-<dot-path-with-dashes>)`

## Publishing to GitHub Packages

1. Create a GitHub repo and set as remote:
   ```bash
   git remote add origin https://github.com/YOUR_ORG/rgr-lab.git
   ```
2. Authenticate npm with a GitHub PAT that has `write:packages` scope:
   ```bash
   npm login --scope=@YOUR_ORG --registry=https://npm.pkg.github.com
   ```
3. Build and publish:
   ```bash
   pnpm build && npm publish
   ```

Engineers install it in their project:
```bash
npm install @YOUR_ORG/rgr-lab
```
Then in their app root:
```ts
import '@YOUR_ORG/rgr-lab/tokens.css'; // load CSS custom properties
import { Button } from '@YOUR_ORG/rgr-lab';
```

## Environment Setup

Copy `.env.example` → `.env` and fill in:
```
FIGMA_TOKEN=figd_...        # Personal access token from Figma account settings
FIGMA_FILE_KEY=abc123...    # From figma.com/design/FILE_KEY/...
```
