// node join.mjs <both.jsonl> <living.jsonl> <out>: today's stored rides of a count (`swap/count.ts`) beside new ones of the living body alone (BODIES=N), for `count.mjs`. Both must have met the same waves at the same moments.
import { readFileSync, writeFileSync } from 'node:fs';
const [, , a, b, out] = process.argv, read = (f) => readFileSync(f, 'utf8').split('\n').slice(0, -1).map((l) => JSON.parse(l)), [old, fresh] = [read(a), read(b)], waves = (list) => JSON.stringify(list.filter((l) => l.kind === 'wave'));
if (old.at(-1).kind !== 'end' || fresh.at(-1).kind !== 'end' || waves(old) !== waves(fresh) || old.at(-1).address !== fresh.at(-1).address) throw new Error(`${b}: not the sea of ${a}, or not finished`);
writeFileSync(out, `${[...old.filter((l) => l.body === 'T'), ...fresh.filter((l) => l.body === 'N'), fresh.at(-1)].map((l) => JSON.stringify(l)).join('\n')}\n`);
