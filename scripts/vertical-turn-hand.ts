/**
 * Dev only (step 3, C): from when on can the game's own balance do it by itself? A ride that was found (`vertical-turn-plan.ts`, `vertical-turn-free.ts`) is ridden with its numbers until a moment, and from there on the balance rides alone,
 * as it is and with one rule more at a time.
 *   env ADDRESS=<file> HAND=<json> OUT=<jsonl> node dist/scripts/vertical-turn-hand.mjs
 * HAND: `{ rides: [{ file, line, name, top }], from, to, step, parts, rules: [{ name, trials, lip, keep }], after }`: handed over from `from` to `to` s from the highest nose, every `step`; `trials`: what is added (`src/dev/knowWall.ts`); `lip`: the player's
 * stick and Compress about the highest nose (`AtTheLip` of `faceDrive.ts`, with `light` put at it); `keep`: the parts that go on with the numbers found, for the question which of them the balance is short of.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { free } from './vertical-turn-free';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
if (process.env.HAND) {
  const job = JSON.parse(readFileSync(process.env.HAND, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  for (const one of job.rides as Any[]) {
    const old = readFileSync(one.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[one.line ?? 0], whole = free({ clip: true, enough: true, top: one.top, from: -1, to: 1.6, after: 2, rounds: 0, many: 1 }, old, () => undefined), top = (one.top ?? whole.free.t) as number;
    write({ ride: one.name, rule: 'as found', found: whole.free });
    console.log(one.name, 'as found', JSON.stringify(whole.free));
    for (const rule of (job.rules ?? [{ name: 'the balance as it is' }]) as Any[]) {
      const row: string[] = [];
      for (let at = job.from ?? -1; at <= (job.to ?? 1) + 1e-6; at += job.step ?? 0.1) {
        const body = old.spec.trials.body as Any, kept = Object.fromEntries(((rule.keep ?? []) as string[]).map((k) => [k, true])), spec = { ...old.spec, ...(rule.lip ? { lip: { ...rule.lip, light: top } } : {}), trials: { ...old.spec.trials, ...rule.trials, options: { ...old.spec.trials.options, ...rule.trials?.options } } };
        const o = free({ clip: true, enough: true, top, from: -1.2, to: at, after: 3 - at, rounds: 0, many: 1, keep: kept }, { ...old, spec: { ...spec, trials: { ...spec.trials, body } } }, () => undefined);
        write({ ride: one.name, rule: rule.name, at: Math.round(at * 100) / 100, found: o.free });
        row.push(`${at.toFixed(1)}: ${o.free.nose ?? '-'}/${o.free.round ?? '-'}/${o.free.alive ?? '-'}`);
      }
      console.log(one.name, '|', rule.name, '| handed over at: highest nose/round/up for |', row.join('  '));
    }
  }
}
