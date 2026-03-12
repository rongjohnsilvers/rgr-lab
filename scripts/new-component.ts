/**
 * new-component.ts
 *
 * Scaffolds a new component with all required files.
 * Run: pnpm generate <ComponentName>
 */

import fs from 'fs';
import path from 'path';

const name = process.argv[2];

if (!name || !/^[A-Z][A-Za-z]+$/.test(name)) {
  console.error('Usage: pnpm generate <ComponentName>  (e.g. pnpm generate Badge)');
  process.exit(1);
}

const dir = path.resolve(`src/components/${name}`);

if (fs.existsSync(dir)) {
  console.error(`Component ${name} already exists at ${dir}`);
  process.exit(1);
}

fs.mkdirSync(dir, { recursive: true });

const component = `import React from 'react';

export interface ${name}Props {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const ${name} = React.forwardRef<HTMLDivElement, ${name}Props>(
  ({ children, style, ...rest }, ref) => {
    return (
      <div ref={ref} style={style} {...rest}>
        {children}
      </div>
    );
  }
);

${name}.displayName = '${name}';
`;

const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { ${name} } from './${name}';

const meta = {
  title: 'Components/${name}',
  component: ${name},
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
} satisfies Meta<typeof ${name}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: '${name}',
  },
};
`;

const barrel = `export { ${name} } from './${name}';
export type { ${name}Props } from './${name}';
`;

fs.writeFileSync(path.join(dir, `${name}.tsx`), component);
fs.writeFileSync(path.join(dir, `${name}.stories.tsx`), stories);
fs.writeFileSync(path.join(dir, 'index.ts'), barrel);

console.log(`✓ Created src/components/${name}/`);
console.log(`  ${name}.tsx`);
console.log(`  ${name}.stories.tsx`);
console.log(`  index.ts`);
console.log(`\nNext: add  export * from './${name}';  to src/components/index.ts`);
