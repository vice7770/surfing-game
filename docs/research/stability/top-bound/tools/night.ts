/**
 * New waves for another computer, one file and nothing else needed (README, "New waves"): one sea of the game is stepped twice (when the usual surfer stands on each wave, `record.ts`; the waves at the reef kept in a tape, `reef.ts`), then on each
 * of its first WAVES waves every hand of a grid rides alone from three places, and where it arrives fast and well pointed the movements of SET ride it with the hand's misses alone (`top.ts`, do 'night'). A line a low turn into OUT.
 * Everything else is written into OUT.work, which goes away at the end. Stopped and begun again it goes on after the last part that was done (the two readings of the sea, each wave).
 * Env: ADDRESS, KEYS (`scripts/stability-ride.ts`), SET (movements, as `cross.py` takes them), SWELL, SEED, OUT, WAVES (3), TRIES (16), and for a trial STICKS, HELDS, PUSHES, STANCES, ALONGS.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const E = process.env;
if (E.PART === 'stands') await import('../../turn-force/tools/record');
else if (E.PART === 'reef') await import('../../wall-glide/tools/reef');
else if (E.PART === 'rides') await import('./top');
else {
  const OUT = resolve(E.OUT!), W = `${OUT}.work`, began = Date.now(), json = (f: string): any[] => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x)), list = (s: string | undefined, d: string): number[] => (s ?? d).split(',').map(Number), told: unknown[] = [{ kind: 'sea', swell: E.SWELL, seed: Number(E.SEED) }], r2 = (x: number): number => Math.round(x * 100) / 100;
  /** One part in a process of its own, unless it was done before; how long it took is kept beside it. */
  const part = (name: string, PART: string, folder: string, env: Record<string, string>): void => {
    const mark = `${W}/${name}.done`, t0 = Date.now();
    if (!existsSync(mark)) {
      rmSync(folder, { recursive: true, force: true }); const r = spawnSync(process.execPath, ['--max-old-space-size=2900', fileURLToPath(import.meta.url)], { cwd: W, env: { ...E, ADDRESS: resolve(E.ADDRESS!), PART, ...env }, stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 1 << 26 });
      if (r.status !== 0) { writeFileSync(`${W}/stopped.txt`, `${name} ${r.status ?? r.signal}\n${String(r.stderr).slice(-2000)}`); process.exit(1); }
      writeFileSync(mark, String(r2((Date.now() - t0) / 6e4)));
    }
    told.push({ kind: 'part', part: name, minutes: Number(readFileSync(mark, 'utf8')) });
  };
  if (existsSync(OUT)) process.exit(0);
  mkdirSync(`${W}/scripts`, { recursive: true }); writeFileSync(`${W}/scripts/stability-ride.ts`, readFileSync(E.KEYS!, 'utf8'));
  part('stands', 'stands', `${W}/stands`, { OUT: `${W}/stands`, HOLD: '1', PERIODS: E.PERIODS ?? '8', WAVES: E.MOST ?? E.WAVES ?? '3' });
  const waves = json(`${W}/stands/log.jsonl`).filter((x) => x.stand !== undefined).map((x) => x.wave as number).slice(0, Number(E.WAVES ?? 3)); told.push({ kind: 'waves', waves });
  part('reef', 'reef', `${W}/reef`, { OUT: `${W}/reef`, SEAS: `${W}/stands`, KEEP: waves.join(','), ALONGS: E.ALONGS ?? '42,48,54', ZS: '-175', SW: '' });
  const places = JSON.parse(readFileSync(`${W}/reef/places.json`, 'utf8')) as Record<string, Record<string, number[]>>;
  for (const wave of waves) {
    const name = `${E.SWELL![0]}${E.SEED}-${wave}`, lows: unknown[] = [];
    for (const [at, place] of Object.entries(places[wave])) for (const st of (E.STANCES ?? 'Mid,Crouch,Low').split(',')) for (const push of list(E.PUSHES, '1,0.75')) for (const b of list(E.STICKS, '0,0.15,0.3,0.45,0.6')) for (const d of list(E.HELDS, '0.9,1.2,1.5,1.8')) {
      // The stick b s after the stand, held for d s: a step's `t` counts from the step's own beginning.
      const legs = { l2: st === 'Crouch' ? 1 : 0, r2: st === 'Low' ? 1 : 0 };
      lows.push({ name: `${name}|${at}|b${b}|${st}|${d}|${push}`, place, low: [...(b ? [{ ...legs, stick: 0, until: { t: b } }] : []), { ...legs, stick: [push, 0, 0.1], until: { t: d } }, { stick: [0, 0, 0.1], l2: 0, r2: 0 }], trims: false, watch: r2(b + d + 3) });
    }
    writeFileSync(`${W}/job-${name}.json`, JSON.stringify({ do: 'night', sea: `${W}/reef`, wave, name, starts: [[0, 0]], lows, set: JSON.parse(readFileSync(E.SET!, 'utf8')), tries: Number(E.TRIES ?? 16) }));
    part(name, 'rides', `${W}/${name}.jsonl`, { KEYS: 'scripts/stability-ride.ts', OUT: `${W}/${name}`, JOB: `${W}/job-${name}.json` });
    for (const x of json(`${W}/${name}.jsonl`)) if (['low', 'turn', 'lost', 'done'].includes(x.kind)) told.push(x); else if (x.kind === 'never') told.push({ kind: 'never', name: x.name });
    rmSync(`${W}/reef/w${wave}.bin`, { force: true });
  }
  told.push({ kind: 'end', minutes: r2((Date.now() - began) / 6e4) }); writeFileSync(`${W}/all`, `${told.map((x) => JSON.stringify(x)).join('\n')}\n`); renameSync(`${W}/all`, OUT); rmSync(W, { recursive: true, force: true });
}
