// The ride bench (it lives on the shelf's branch) on another tree's game: env TREE=<that tree> BENCH=<the bench's tree> IN= TO=
import { existsSync } from 'node:fs';
const { TREE, BENCH } = process.env;
const file = (path) => [path, `${path}.ts`].find((p) => existsSync(p) && /\.[a-z]+$/.test(p));
export default {
  input: process.env.IN, platform: 'node',
  output: { file: process.env.TO, format: 'esm', inlineDynamicImports: true },
  plugins: [{ name: 'tree', resolveId(source, importer) {
    if (source.startsWith('TREE/')) return file(source.replace('TREE', TREE));
    if (source.startsWith('BENCH/')) return file(source.replace('BENCH', BENCH));
    if (!importer?.startsWith(`${BENCH}/scripts/`)) return null;
    if (source.startsWith('../src/')) return file(`${TREE}/${source.slice(3)}`) ?? null;
    if (source.startsWith('./')) return file(`${TREE}/scripts/${source.slice(2)}`) ?? null;
    return null;
  } }],
};
