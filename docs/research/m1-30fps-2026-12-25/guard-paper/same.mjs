// node same.mjs <one bundle> <other bundle> [--seeds=100] [--salt=1] [--held=never]   (the bundles are made by bundle.sh)
// Both guards of two versions side by side, called as main.ts calls them: the sea's, the picture's, then the hand-over; limits, `held`, screens, places (also in the same sea), pauses, seas, resets and loads change all the time.
// Everything that can be seen from outside has to be the same bits at every callback. `--held=never`: no picture may ever be left out, so the picture guard never stands aside; there a version from before that rule (1d22423e9) has to be the same too.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const [fa, fb] = process.argv.slice(2), flag = (name, or) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? or;
const A = await import(pathToFileURL(resolve(fa)).href), B = await import(pathToFileURL(resolve(fb)).href), SEEDS = Number(flag('seeds', 100)), SALT = Number(flag('salt', 1)), NEVER = flag('held', '') === 'never';
const chance = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const view = new DataView(new ArrayBuffer(8)), bits = (x) => { if (typeof x !== 'number') return String(x); view.setFloat64(0, x); return view.getBigUint64(0); };
const seen = { callbacks: 0, aside: 0, turned: 0, handed: 0, taken: 0, lost: 0, pauses: 0, resets: 0, seas: 0, places: 0, small: 0, down: 0, up: 0 }; let differ = 0, first;
for (let seed = 1; seed <= SEEDS; seed += 1) {
  const r = chance(seed * 7919 + SALT * 104729 + 15485863), pick = (list) => list[Math.floor(r() * list.length)], SCREENS = [60, 60, 59.94, 90, 120, 120, 240, 50, 75, 100, 144, 48, 165, 58, 59, 118, 61];
  const pair = [A, B].map((V) => ({ p: new V.PictureGuard(), s: new V.SeaGuard(false) })), [a] = pair;
  let hz = pick(SCREENS), limit = r() < 0.85 ? 1000 / 30 : 1000 / 60, heldNow = !NEVER && r() < 0.85, wall = 1000 * r(), sea = 1, place = 'canyon big', leftOut = 0, wave = 0, base = 8 + 18 * r(), debt = 0, seaTime = 0, clock = 100 * r(), lag = 0, slow = 0, letOff = 0, was;
  const told = r() < 0.5, jitter = pick([0.1, 0.1, 2, 5]), calls = Math.floor(15000 + 30000 * r());
  for (const g of pair) g.s.setPlayer(false, wall, limit > 25);
  for (let n = 0; n < calls && !differ; n += 1) {
    if (wave ? r() < 0.008 : r() < 0.0008) wave = wave ? 0 : r() < 0.8 ? 4 + 28 * r() : 70 * r();
    if (r() < 0.0004) base = r() < 0.7 ? 5 + 20 * r() : 20 + 35 * r();
    if (r() < 0.0003) hz = pick(SCREENS);
    if (r() < 0.0004) heldNow = r() < 0.8 && !NEVER;
    const size = Math.min(a.s.level.scale, a.p.scale), refresh = 1000 / hz, ms = (base + wave) * (0.4 + 0.6 * size * size) * (0.85 + 0.3 * r());
    debt = Math.max(0, debt + ms - limit);
    let gap = Math.max(refresh, Math.round(limit / refresh + (Math.abs(limit / refresh - Math.round(limit / refresh)) > 0.08 ? r() - 0.5 : 0)) * refresh);
    if (debt > refresh) { const more = Math.ceil(Math.min(debt, 3 * limit) / refresh); gap += more * refresh; debt = Math.max(0, debt - more * refresh); }
    if (heldNow && r() < (wave > 8 ? 0.1 : 0.003)) { leftOut += 1; gap = refresh; }
    gap += jitter * (r() - 0.5); if (r() < 0.0003) gap += 100 + 900 * r(); if (r() < 0.00005) gap = -5 * r();
    wall += gap; clock += Math.max(0, gap) / 1000; if (slow ? r() < 0.01 : r() < 0.0004) slow = slow ? 0 : 0.4 * r(); lag += slow * Math.max(0, gap) / 1000; seaTime = Math.floor((clock - lag) * 60) / 60; if (r() < 0.0005) letOff += r() / 60;
    if (r() < 0.0002) { sea += 1; seen.seas += 1; if (r() < 0.4) { place = pick(['canyon big', 'canyon small', 'pool', 'canyon big beach']); seen.places += 1; } }
    if (r() < 0.0003) { place = pick(['canyon big', 'canyon small', 'pool', 'canyon big beach']); seen.places += 1; }
    if (r() < 0.00015) { seen.resets += 1; const one = r(); if (one < 0.5) { limit = pick([1000 / 30, 1000 / 30, 1000 / 60]); for (const g of pair) g.s.setPlayer(false, undefined, limit > 25); } const said = pair.map((g) => g.p.reset(one < 0.2 ? wall : undefined)); if (said[0] !== said[1]) { differ += 1; first ??= { seed, n, reset: said }; } }
    const pause = r() < 0.0003, nothing = r() < 0.00005, screen = r() < 0.97 ? refresh * (1 + 0.002 * (r() - 0.5)) + (r() < 0.02 ? Math.floor(4 * r()) * refresh : 0) : r() < 0.5 ? undefined : 0;
    if (pause) { seen.pauses += 1; wall += r() < 0.5 ? 20 * r() : 5000 * r(); }
    const card = a.p.timing ? (r() < 0.9 ? [ms] : []) : [], wait = told && limit < 20 && r() < 0.9 ? 2 + r() + debt : undefined, work = r() < 0.98 ? 4 + 12 * r() : 40 * r();
    const out = pair.map((g) => {
      const sample = pause ? undefined : { wallMs: nothing ? Number.NaN : wall, seaTime, sea, leftOut: (g.p.lost ?? 0) - letOff };
      const level = g.s.frame(sample), answer = g.p.frame(sample && { wallMs: sample.wallMs, leftOut, interval: limit, sea, place, held: heldNow, card: [...card], size, screen, wait, work });
      const given = g.p.handOver?.(), took = given !== undefined && g.s.goOnFrom(given, wall); if (g === a && given !== undefined) { seen.handed += 1; if (took) seen.taken += 1; }
      return { level, answer, given, took, at: g.s.level.scale, step: g.s.step, speed: g.s.speed, holds: g.s.held(wall), scale: g.p.scale, breath: g.p.breath, timing: g.p.timing, lost: g.p.lost ?? 0 };
    });
    seen.callbacks += 1; if (a.p.aside) seen.aside += 1; if (a.p.aside !== was) seen.turned += 1; was = a.p.aside; if (size < 1) seen.small += 1;
    const bad = Object.keys(out[0]).filter((k) => bits(out[0][k]) !== bits(out[1][k]) && !(typeof out[0][k] !== 'number' && out[0][k] === out[1][k]));
    if (bad.length) { differ += 1; first ??= { seed, n, hz, limit, heldNow, place, bad, one: out[0], other: out[1] }; }
  }
  seen.lost += a.p.lost ?? 0; for (const e of a.s.history) if (e.kind in seen) seen[e.kind] += 1;
  if (differ) break;
}
console.log(`${seen.callbacks} callbacks: aside ${(100 * seen.aside / seen.callbacks).toFixed(0)} %, went aside or came back ${seen.turned}, handed ${seen.handed} sizes of which the sea's guard took ${seen.taken}, lost ${seen.lost.toFixed(1)} s, small ${(100 * seen.small / seen.callbacks).toFixed(0)} %, its steps ${seen.down} down ${seen.up} up, pauses ${seen.pauses}, resets ${seen.resets}, seas ${seen.seas}, places ${seen.places}`);
console.log(differ ? `DIFFER: ${JSON.stringify(first)}` : 'the same to the last bit');
