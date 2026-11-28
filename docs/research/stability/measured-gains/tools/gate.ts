/**
 * 3.6o: the gate's table per stance and speed for the best candidate of each stance by the merit (both searches; none
 * passes, so none is chosen), with its weights and gains beside today's, and S0 on the three combined.
 *
 *   node <s>/gate.mjs <twins dir> <scratch 36o dir> > docs/research/stability/measured-gains/results/gate.md
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { blendOf } from '../../lean-speed/tools/lib';
import { CAP, DEPTH, NAMES, ZERO, candFactory, f, loadS0, mults, s0Of, todayFactory, type Any, type Sets, type StanceName } from './glib';

const [dir, s] = process.argv.slice(2);
const ST: StanceName[] = ['tall', 'Compress', 'tuck'];
const say = (x = '') => console.log(x);
const best: Record<StanceName, Any> = {} as Any;
const todayRow: Record<StanceName, Any> = {} as Any;
for (const st of ST) {
  const a = JSON.parse(readFileSync(join(s, `search-${st}.json`), 'utf8')), b = JSON.parse(readFileSync(join(s, `search2-${st}.json`), 'utf8'));
  todayRow[st] = a.today;
  // The amended merit ranks the second search; the first search's best by its own merit is beside it.
  best[st] = [...b.entries].sort((x: Any, y: Any) => y.merit - x.merit)[0];
}
say('# 3.6o: the gate per stance and speed, for the best candidate of each stance (none passes)');
say('');
say('*The best by Amendment 1\'s merit over the second search (which re-evaluates the first search\'s 50 least unstable and today\'s). Each cell candidate / today\'s. ζ: `closedLoop` least damping, 6 ticks (a real unstable mode reads −1); "need" = max(0.15, 2 × today\'s). Runs: the bench\'s ask, 600 ticks; Δ is the candidate less today\'s, the worst of the run\'s two rails; ticks: ankle past 0.25 rad, twist past 100 N·m, feet over their bound, summed over the two rails.*');
say('');
for (const st of ST) {
  const e = best[st], t = todayRow[st];
  say(`## ${st}: ${e.name}; fails ${e.v.fails.join(', ')}`);
  say('');
  say(`| weight | ${NAMES.join(' | ')} |`);
  say(`| --- | ${NAMES.map(() => '---').join(' | ')} |`);
  say(`| × today's | ${mults(e.logs).map((x) => f(x, 2)).join(' | ')} |`);
  say('');
  say('| v m/s | check 1: ζ fitted rail 0 / 12° (need) | largest \\|z\\| fitted | check 3: ζ today\'s picture rail 0 / 12° | check 4 today\'s picture: Δθ(+0.5 s) deg; Δ min yaw rate deg/s; Δ least heading deg | check 4 fitted picture: the same | check 5 ticks today\'s picture | check 5 ticks fitted picture |');
  say('| --- | --- | --- | --- | --- | --- | --- | --- |');
  e.row.points.forEach((p: Any, i: number) => {
    const q = t.points[i];
    const need = q.zF.map((z: number) => Math.max(0.15, 2 * z));
    const d = (pic: string) => {
      const keys = [`${pic}|zero`, `${pic}|schedule`];
      const w = (k: string) => Math.min(...keys.map((x) => p.runs[x][k] - q.runs[x][k]));
      const tk = (r: Any) => keys.map((x) => `${r.runs[x].ankle + 0},${r.runs[x].twist},${r.runs[x].feet}`).join(' + ');
      return { s: `${f(w('bank05'), 2)}; ${f(w('minYaw05'), 2)}; ${f(w('minHead05'), 3)}`, t: `${tk(p)} / ${tk(q)}` };
    };
    const a = d('today'), b = d('fitted');
    say(`| ${p.v} | ${f(p.zF[0])} / ${f(p.zF[1])} (${f(need[0], 2)}, ${f(need[1], 2)}); today ${f(q.zF[0])} / ${f(q.zF[1])} | ${f(p.rF[0], 4)} / ${f(p.rF[1], 4)} | ${f(p.zP[0])} / ${f(p.zP[1])}; today ${f(q.zP[0])} / ${f(q.zP[1])} | ${a.s} | ${b.s} | ${a.t} | ${b.t} |`);
  });
  // The gains beside today's at 8 m/s, rail 0.
  const sets: Sets = { tall: ZERO, Compress: ZERO, tuck: ZERO, [st]: e.logs };
  const kc = blendOf(candFactory(sets), 8, DEPTH[st], 0).k, kt = blendOf(todayFactory, 8, DEPTH[st], 0).k;
  say('');
  say(`Gains K at 8 m/s, rail 0 (u = −K x̂; the state ${['φ', 'φ̇', 'θ', 'θ̇', 'r', 'β', 'θ_t', 'ω_u', 'δ', 'τ_a'].join(', ')}), candidate / today's:`);
  say('');
  say(`- ankle: ${kc[0].map((v: number, j: number) => `${f(v, 3)} / ${f(kt[0][j], 3)}`).join('; ')}`);
  say(`- twist: ${kc[1].map((v: number, j: number) => `${f(v, 1)} / ${f(kt[1][j], 1)}`).join('; ')}`);
  say('');
  void CAP;
}
const bases = loadS0(dir);
const comb: Sets = { tall: best.tall.logs, Compress: best.Compress.logs, tuck: best.tuck.logs };
const s0 = s0Of(bases, candFactory(comb)), s0t = s0Of(bases, todayFactory);
say(`## Check 2 (S0), the three best combined: ${ST.map((st) => `${st} ${f(s0[st]!.zeta)} (today ${f(s0t[st]!.zeta)}, n ${s0[st]!.n})`).join('; ')}`);
