import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { rolldown } from 'rolldown';
import { beforeAll, describe, expect, it } from 'vitest';

/** The page's first script as a build makes it, and every file that comes with it (what an `import()` brings comes later). */
const root = fileURLToPath(new URL('..', import.meta.url));
const imports = new Map<string, readonly string[]>();
let first: string[];
let packed: number;

beforeAll(async () => {
  const bundle = await rolldown({
    input: `${root}src/start.ts`, platform: 'browser', logLevel: 'silent', moduleTypes: { '.css': 'empty', '.wasm': 'asset' },
    plugins: [{ name: 'graph', moduleParsed: ({ id, importedIds }) => { imports.set(id, importedIds); } }],
  });
  const { output } = await bundle.generate({ format: 'esm', minify: true });
  const entry = output.find((file) => file.type === 'chunk' && file.isEntry)!;
  const files = new Set([entry.fileName]);
  for (const name of files) for (const file of output) if (file.fileName === name && file.type === 'chunk') for (const more of file.imports) files.add(more);
  packed = [...files].reduce((sum, name) => sum + gzipSync((output.find((file) => file.fileName === name) as { code: string }).code).length, 0);
  // By what each file names, not by what the bundler finds in use: a file shared with the game is kept whole.
  const seen = new Set([`${root}src/start.ts`]);
  for (const id of seen) for (const next of imports.get(id) ?? []) seen.add(next);
  first = [...seen].map((id) => id.replace(root, ''));
}, 120000);

describe("the page's first script", () => {
  it('holds the menus and no three.js', () => {
    expect(first).toContain('src/ui/App.ts');
    expect(first.filter((id) => id.includes('node_modules'))).toEqual([]);
  });

  it('holds nothing that steps or draws the sea', () => {
    expect(first.filter((id) => /SurfZoneRunner|SurfZoneSimulation|PhysicalMode|src\/main\.ts|src\/physics\/(?!riderPosture)/.test(id))).toEqual([]);
  });

  it("takes the pool's sizes without its floors (`poolSizes.ts`)", () => {
    expect(first).not.toContain('src/wave/pool.ts');
  });

  it('stays small enough to be there soon on a slow line', () => {
    expect(packed).toBeLessThan(90_000);
  });
});
