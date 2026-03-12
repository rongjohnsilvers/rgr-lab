/**
 * sync-tokens.ts
 *
 * Fetches Figma Variables from your Figma file and writes them as DTCG-format
 * JSON files to tokens/figma/. One file is written per Variable Collection.
 *
 * Run: pnpm tokens:sync
 *
 * Requires .env with FIGMA_TOKEN and FIGMA_FILE_KEY.
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';

const FIGMA_TOKEN = process.env.FIGMA_TOKEN;
const FIGMA_FILE_KEY = process.env.FIGMA_FILE_KEY;

if (!FIGMA_TOKEN || !FIGMA_FILE_KEY) {
  console.error('Missing FIGMA_TOKEN or FIGMA_FILE_KEY in .env');
  process.exit(1);
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface FigmaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface FigmaVariableAlias {
  type: 'VARIABLE_ALIAS';
  id: string;
}

type FigmaValue = number | string | boolean | FigmaColor | FigmaVariableAlias;

interface FigmaVariable {
  id: string;
  name: string;
  resolvedType: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN';
  valuesByMode: Record<string, FigmaValue>;
  description?: string;
  scopes?: string[];
}

interface FigmaVariableCollection {
  id: string;
  name: string;
  modes: { modeId: string; name: string }[];
  defaultModeId: string;
}

interface FigmaVariablesResponse {
  meta: {
    variables: Record<string, FigmaVariable>;
    variableCollections: Record<string, FigmaVariableCollection>;
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.round(n * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbaToString(color: FigmaColor): string {
  if (color.a === 1) return rgbToHex(color.r, color.g, color.b);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `rgba(${r}, ${g}, ${b}, ${color.a.toFixed(2)})`;
}

function isColor(v: FigmaValue): v is FigmaColor {
  return typeof v === 'object' && v !== null && 'r' in v;
}

function isAlias(v: FigmaValue): v is FigmaVariableAlias {
  return typeof v === 'object' && v !== null && (v as FigmaVariableAlias).type === 'VARIABLE_ALIAS';
}

/** Convert a Figma variable name like "Color/Brand/Primary/500" → nested object path. */
function nameToDotPath(name: string): string[] {
  return name
    .split('/')
    .map((segment) =>
      segment
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
    );
}

/** Deep-set a value in a nested object given a path array. */
function deepSet(obj: Record<string, unknown>, path: string[], value: unknown): void {
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    if (typeof cur[key] !== 'object' || cur[key] === null) {
      cur[key] = {};
    }
    cur = cur[key] as Record<string, unknown>;
  }
  cur[path[path.length - 1]] = value;
}

function resolveValue(
  value: FigmaValue,
  resolvedType: FigmaVariable['resolvedType'],
  variableMap: Record<string, FigmaVariable>,
  collectionMap: Record<string, FigmaVariableCollection>
): { $value: string | number | boolean; $type: string } | { $value: string; $type: string } {
  if (isAlias(value)) {
    const ref = variableMap[value.id];
    if (ref) {
      const refPath = nameToDotPath(ref.name).join('.');
      return { $value: `{${refPath}}`, $type: dtcgType(resolvedType) };
    }
    return { $value: `{unknown}`, $type: dtcgType(resolvedType) };
  }

  if (resolvedType === 'COLOR' && isColor(value)) {
    return { $value: rgbaToString(value), $type: 'color' };
  }
  if (resolvedType === 'FLOAT') {
    return { $value: value as number, $type: 'number' };
  }
  if (resolvedType === 'STRING') {
    return { $value: value as string, $type: 'string' };
  }
  if (resolvedType === 'BOOLEAN') {
    return { $value: String(value), $type: 'string' };
  }

  return { $value: String(value), $type: 'string' };
}

function dtcgType(figmaType: FigmaVariable['resolvedType']): string {
  switch (figmaType) {
    case 'COLOR': return 'color';
    case 'FLOAT': return 'number';
    default: return 'string';
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`Fetching variables from Figma file: ${FIGMA_FILE_KEY}`);

  const res = await fetch(
    `https://api.figma.com/v1/files/${FIGMA_FILE_KEY}/variables/local`,
    { headers: { 'X-Figma-Token': FIGMA_TOKEN! } }
  );

  if (!res.ok) {
    const text = await res.text();
    console.error(`Figma API error (${res.status}): ${text}`);
    process.exit(1);
  }

  const data = (await res.json()) as FigmaVariablesResponse;
  const { variables, variableCollections } = data.meta;

  // Group variables by collection
  const byCollection: Record<string, FigmaVariable[]> = {};
  for (const variable of Object.values(variables)) {
    const collection = Object.values(variableCollections).find((c) =>
      // Variables reference their collection via ID
      Object.values(variables).some(
        (v) => v.id === variable.id
      )
    );
    // Find collection by matching variable's collection membership
    const collectionId = Object.keys(variableCollections).find((cid) => {
      // Figma doesn't directly expose collectionId on the variable in this endpoint
      // but we can group by looking at the variable IDs vs collection defaultModeId patterns
      // The reliable way: variable IDs include the collection node ID
      return variable.id.includes(cid.replace('VariableCollectionId:', '').split(':')[0]);
    });

    const key = collectionId ?? 'default';
    if (!byCollection[key]) byCollection[key] = [];
    byCollection[key].push(variable);
  }

  const outDir = path.resolve('tokens/figma');
  fs.mkdirSync(outDir, { recursive: true });

  let totalWritten = 0;

  for (const [collectionId, vars] of Object.entries(byCollection)) {
    const collection = variableCollections[collectionId];
    const collectionName = collection
      ? collection.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      : 'tokens';
    const defaultModeId = collection?.defaultModeId ?? Object.keys(vars[0]?.valuesByMode ?? {})[0];

    const tokens: Record<string, unknown> = {};

    for (const variable of vars) {
      const value = variable.valuesByMode[defaultModeId];
      if (value === undefined) continue;

      const path = nameToDotPath(variable.name);
      const resolved = resolveValue(value, variable.resolvedType, variables, variableCollections);

      const entry: Record<string, unknown> = { ...resolved };
      if (variable.description) entry.$description = variable.description;

      deepSet(tokens, path, entry);
    }

    const outPath = path.resolve(outDir, `${collectionName}.json`);
    fs.writeFileSync(outPath, JSON.stringify(tokens, null, 2));
    console.log(`  ✓ tokens/figma/${collectionName}.json (${vars.length} variables)`);
    totalWritten += vars.length;
  }

  console.log(`\nDone. ${totalWritten} variables written to tokens/figma/`);
  console.log('Run `pnpm tokens:build` to generate CSS and TS from these tokens.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
