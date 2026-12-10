"""3.9q phase 2 (REGISTRATION.md amendment G.4): the first up turns of 1a, each arm against A0, on `upturn.py`'s own turn
reader (`turn_of`, `--from 0.2` as amendment F; nothing in it changed).

usage: python3 -I p2up.py <runs dir> [--seeds 1,2,3] [--arms A0,R,S,C] [--base A0]   files <runs dir>/sl/<arm>/big_s<seed>.jsonl
(3.9q phase 3: `--base` names the arm the others are paired with, A0 by default; nothing else changed.)

Per arm, `hisway:sline` and `hisway:sline1` pooled (and each apart):
- **first up turns** reached, and those that **fall** by the registered window (a fall in the turn or within 0.5 s of its
  end); the falls 0.5-1.0 s after the end listed apart (the coordinator's reader counted one such as a fall);
- **above 11 m/s** through the water at the first step: turns and falls (`speed`'s line);
- the **lag at a lean of 30-45 deg** p50 (falls, holds, all) and the **lean's rate at 0.1-0.5 s** p50 by 1 m/s bins of the
  speed at the first step (F.4's measures);
- **the side of each fall**: the body's bank toward the turn on the last `o` row (in > +10 deg, out < -10, else level);
- **the peak lean** p50 and **the arm's read-out** (`ut.act` share of the turn's `o` rows, rail latches);
- **paired with A0** on the same ride (script, seed, wave, both reaching the turn): hold -> fall and fall -> hold.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn as U  # noqa: E402

args = sys.argv[1:]
root = args[0]
seeds = [int(x) for x in args[args.index('--seeds') + 1].split(',')] if '--seeds' in args else [1, 2, 3]
arms = args[args.index('--arms') + 1].split(',') if '--arms' in args else ['A0', 'R', 'S', 'C']
BASE = args[args.index('--base') + 1] if '--base' in args else 'A0'
SCRIPTS = ('hisway:sline', 'hisway:sline1')
q, fmt = U.q, U.fmt

rides = []
for arm in arms:
    for script in SCRIPTS:
        for seed in seeds:
            path = os.path.join(root, 'sl', arm, f'big_s{seed}.jsonl')
            if not os.path.exists(path):
                continue
            for wave, rd in sorted(U.rides_of(path, script).items()):
                rides.append(((arm, script, seed, wave), rd))
c1, c2 = U.roll_sign([rd for k, rd in rides if k[0] == BASE] or [rd for _, rd in rides])
s_q = 1 if c1 * c2 >= 0 else -1
turns = {}
for key, rd in rides:
    t = U.turn_of(rd, s_q, 0.2)
    if t is None:
        continue
    O = rd.get('o', {})
    S = rd.get('s', {})
    ks = sorted(S)
    k_end = next((k for k in ks if k > t['k0'] and S[k]['ph'] != 1), None)
    standing = [k for k in sorted(rd.get('f', {})) if rd['f'][k]['ph'] == 'standing']
    last = max(standing) if standing else t['k0']
    end_t = (k_end if k_end is not None else last) / 60
    summ = rd.get('sum', {})
    fell = summ.get('fellAfterStand')
    t['after'] = None if fell is None else fell - end_t
    t['cause'] = summ.get('cause')
    lo = O[max(O)] if O else None
    t['side'] = None
    if fell is not None and lo is not None:
        b = lo['bank'] * t['sg']
        t['side'] = 'in' if b > 10 else ('out' if b < -10 else 'level')
    inturn = [O[k] for k in sorted(O) if t['k0'] <= k <= (k_end if k_end is not None else last)]
    uts = [o['ut'] for o in inturn if 'ut' in o]
    t['act'] = (sum(1 for u in uts if u['act']) / len(uts)) if uts else None
    t['latch'] = (max(u['n'] for u in uts) - min(u['n'] for u in uts)) if uts else None
    turns[key] = t


def summary(sel, name):
    falls = [t for t in sel if t['falls']]
    holds = [t for t in sel if not t['falls']]
    late = [t for t in holds if t['after'] is not None and t['after'] <= 1.0 + 1e-9]
    fast = [t for t in sel if (t['mech']['v0'] or 0) >= 11]
    lag = lambda ts: q([x['lag'] for t in ts for x in t['samples'] if 30 <= x['lean'] <= 45], .5)
    rate = lambda ts: q([t['mech']['leanRate'] for t in ts if t['mech']['leanRate'] is not None], .5)
    sides = {}
    for t in falls:
        sides[t['side']] = sides.get(t['side'], 0) + 1
    causes = {}
    for t in falls:
        causes[t['cause']] = causes.get(t['cause'], 0) + 1
    acts = [t['act'] for t in sel if t['act'] is not None]
    latches = [t['latch'] for t in sel if t['latch'] is not None]
    print(f"| {name} | {len(sel)} | {len(falls)} | {len(late)} | {len(fast)}, {sum(1 for t in fast if t['falls'])} | "
          f"{fmt(lag(falls))} / {fmt(lag(holds))} / {fmt(lag(sel))} | {fmt(rate([t for t in sel if 11 <= (t['mech']['v0'] or 0) < 12]), 0)} / {fmt(rate(fast), 0)} / {fmt(rate(sel), 0)} | "
          f"{fmt(q([t['peakLean'] for t in falls], .5))} / {fmt(q([t['peakLean'] for t in holds], .5))} | "
          f"{', '.join(f'{k} {v}' for k, v in sorted(sides.items(), key=lambda x: str(x[0])))} | {', '.join(f'{k} {v}' for k, v in causes.items())} | "
          f"{fmt(q(acts, .5), 2) if acts else '-'}, {sum(latches) if latches else '-'} |")


print(f'seeds {seeds}; roll ledger sign {s_q:+d}')
print('\n| arm, scripts | first up turns | fall (in it or within 0.5 s) | late falls 0.5-1.0 s (counted held) | at >= 11 m/s: turns, falls | lag at a lean of 30-45 deg p50: falls / holds / all | lean rate 0.1-0.5 s p50, deg/s: 11-12 m/s / >= 11 / all | peak lean p50: falls / holds | falls by the bank at the end (in / out / level) | causes | arm acting: share of the turn p50, latches |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for arm in arms:
    for script in (None,) + SCRIPTS:
        sel = [t for k, t in turns.items() if k[0] == arm and (script is None or k[1] == script)]
        if sel:
            summary(sel, f"{arm}{'' if script is None else ', ' + script.split(':')[1]}")

print('\nBins of 1 m/s at the first step: n, falls, the lean rate p50 (deg/s)')
for arm in arms:
    bins = {}
    for k, t in turns.items():
        if k[0] == arm and t['mech']['v0'] is not None:
            bins.setdefault(int(t['mech']['v0']), []).append(t)
    print(f"- {arm}: " + '; '.join(f"{b}-{b + 1}: {len(ts)}, {sum(1 for t in ts if t['falls'])}, {fmt(q([t['mech']['leanRate'] for t in ts if t['mech']['leanRate'] is not None], .5), 0)}" for b, ts in sorted(bins.items())))

print(f'\nPaired with {BASE} (same script, seed and wave; both reach the first up turn)')
for arm in arms:
    if arm == BASE:
        continue
    both = [(t, turns[(BASE,) + k[1:]]) for k, t in turns.items() if k[0] == arm and (BASE,) + k[1:] in turns]
    hf = [k for k, t in turns.items() if k[0] == arm and (BASE,) + k[1:] in turns and t['falls'] and not turns[(BASE,) + k[1:]]['falls']]
    fh = [k for k, t in turns.items() if k[0] == arm and (BASE,) + k[1:] in turns and not t['falls'] and turns[(BASE,) + k[1:]]['falls']]
    only_a0 = [k for k in turns if k[0] == BASE and (arm,) + k[1:] not in turns]
    only_arm = [k for k in turns if k[0] == arm and (BASE,) + k[1:] not in turns]
    same = sum(1 for t, u in both if json.dumps(t['samples'], sort_keys=True) == json.dumps(u['samples'], sort_keys=True))
    name = lambda ks: ', '.join(sc.split(':')[1] + f' s{sd} w{w}' for _, sc, sd, w in ks)
    print(f"- {arm}: {len(both)} paired ({same} with every sample equal); hold -> fall {len(hf)} ({name(hf)}); "
          f"fall -> hold {len(fh)} ({name(fh)}); reached by {BASE} only {len(only_a0)}, by {arm} only {len(only_arm)}")

print('\nEvery first up turn (arm, script, seed, wave): end, fall time after the turn\'s end (s), cause, the side, v at the press, lean rate, peak lean')
for k in sorted(turns):
    t = turns[k]
    print(f"- {k[0]} {k[1].split(':')[1]} s{k[2]} w{k[3]}: {t['end']}, {fmt(t['after'], 2)}, {t['cause']}, {t['side']}, {fmt(t['mech']['v0'], 2)}, {fmt(t['mech']['leanRate'], 0)}, {fmt(t['peakLean'])}")
