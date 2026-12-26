/**
 * Builds src/wave/kernels/seaKernels.c into src/wave/kernels/seaKernelsWasm.ts, the module's bytes as text, which is
 * committed: the game's build needs no C compiler. Any clang with the wasm32 target does (Apple's command line tools' too);
 * no linker: the one object file, which has no data, stack or table of its own, becomes the module by naming its functions
 * as exports and dropping the linker's notes.
 *
 *   node scripts/build-sea-kernels.mjs           write it
 *   node scripts/build-sea-kernels.mjs --check   fail if what is committed isn't what this compiler makes
 *   … --lld <path>                               where clang knows no wasm32 (Apple's before 21): it hands LLVM's own code to
 *                                                this linker, which makes the object. A Rust toolchain brings one:
 *                                                ~/.rustup/toolchains/<name>/lib/rustlib/<host>/bin/rust-lld
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'wave', 'kernels');
const work = mkdtempSync(join(tmpdir(), 'sea-kernels-'));
let object;
try {
  const out = join(work, 'kernels.o');
  // -ffp-contract=off and no fast math: the C's arithmetic as written, as JavaScript's is.
  const compile = (into, ...more) => execFileSync('clang', ['--target=wasm32', '-msimd128', '-O3', '-ffp-contract=off', '-fno-math-errno', '-ffreestanding', '-Wall', '-Werror', ...more, '-c', join(folder, 'seaKernels.c'), '-o', into], { stdio: 'inherit' });
  const lld = process.argv.includes('--lld') ? process.argv[process.argv.indexOf('--lld') + 1] : undefined;
  if (lld) {
    const code = join(work, 'kernels.bc');
    compile(code, '-emit-llvm');
    execFileSync(lld, ['-flavor', 'wasm', code, '-o', join(work, 'linked.wasm'), '--no-entry', '--export-all', '--import-memory', '--lto-O3', `--lto-obj-path=${out}`], { stdio: 'inherit' });
  } else compile(out);
  object = readFileSync(out);
} finally {
  rmSync(work, { recursive: true });
}

/** The object's sections: { id, body }, and its functions' names from the `linking` note. */
let at = 8;
const leb = () => {
  let value = 0;
  for (let shift = 0; ; shift += 7) {
    const byte = object[at++];
    value |= (byte & 127) << shift;
    if (byte < 128) return value >>> 0;
  }
};
const name = () => { const length = leb(); at += length; return object.toString('utf8', at - length, at); };
const sections = [];
const exported = [];
while (at < object.length) {
  const id = object[at++];
  const size = leb();
  const start = at;
  if (id === 0 && name() === 'linking') {
    if (leb() !== 2) throw new Error('unknown linking note');
    while (at < start + size) {
      const kind = object[at++];
      const end = leb() + at;
      if (kind === 8) {
        for (let left = leb(); left > 0; left -= 1) {
          const symbol = object[at++];
          const flags = leb();
          if (symbol !== 0) {
            // The memory needs no symbol; anything else (data, the stack) would need a linker.
            throw new Error('the kernels may only hold functions');
          }
          const index = leb();
          const undefined_ = (flags & 0x10) !== 0;
          if (undefined_ && !(flags & 0x40)) continue;
          const text = name();
          if (!undefined_ && !(flags & 0x2)) exported.push({ text, index });
        }
      }
      at = end;
    }
  }
  if (id !== 0) sections.push({ id, body: object.subarray(start, start + size) });
  at = start + size;
}
const uleb = (value) => { const out = []; do { out.push((value & 127) | (value > 127 ? 128 : 0)); value >>>= 7; } while (value); return out; };
const section = (id, body) => Buffer.from([id, ...uleb(body.length), ...body]);
const exports_ = section(7, [...uleb(exported.length), ...exported.flatMap(({ text, index }) => [...uleb(text.length), ...Buffer.from(text), 0, ...uleb(index)])]);
const bytes = Buffer.concat([
  object.subarray(0, 8), ...sections.filter(({ id }) => id < 7).map(({ id, body }) => section(id, body)), exports_,
  ...sections.filter(({ id }) => id > 7).map(({ id, body }) => section(id, body)),
]);
if (!WebAssembly.validate(bytes)) throw new Error('the kernels are not a valid module');

const file = join(folder, 'seaKernelsWasm.ts');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const compiler = execFileSync('clang', ['--version'], { encoding: 'utf8' }).split('\n')[0];
const text = `// Built from seaKernels.c by scripts/build-sea-kernels.mjs; don't edit.
/** The compiler, and the SHA-256 of the C it was given and of the module it made: \`seaKernels.test.ts\` holds both files to them. */
export const SEA_KERNELS_BUILD = {
  compiler: '${compiler}',
  source: '${sha(readFileSync(join(folder, 'seaKernels.c')))}',
  module: '${sha(bytes)}',
} as const;
/** The module, in base 64. */
export const SEA_KERNELS =\n${bytes.toString('base64').match(/.{1,116}/g).map((line) => `  '${line}'`).join(' +\n')};\n`;
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== text) throw new Error('seaKernelsWasm.ts is not what seaKernels.c builds to here');
} else writeFileSync(file, text);
console.log(`${bytes.length} bytes: ${exported.map(({ text: t }) => t).join(', ')}`);
