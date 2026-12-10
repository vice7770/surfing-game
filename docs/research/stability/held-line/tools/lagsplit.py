"""3.9q phase 2, a check of the coordinator's lag split (its 13:58 UTC note, `<scratch>/39q-review/lag_split.py`), with
upturn.py's own turns (`turn_of`, the registered window: a fall in the turn or within 0.5 s of its end).

usage: python3 -I lagsplit.py <runs dir> <arm dir, e.g. sl/A0> <seeds csv>

Every first up turn of `hisway:sline` and `hisway:sline1`, every frame (1/60 s) from its first step to its last standing
step or its end, the rider's sign (+ toward the turn, the stick's side at the first step):
- the lean `o.bank`, the rail `o.rail`, the lag = lean - rail;
- the ankle angle = bank - roll (`-tR`, toward the turn), the command `o.aRest` (rad, shown in deg);
- the spring's give = the ankle angle - aRest; the face term = the lag - the ankle angle (the rail is `roll` less the
  face's tilt under the board).
At a lean of 30-45 deg: each turn's median first, then the median (p25-p75) over the falls and over the holds. At the
press (the first step): side x aRest. Also the time from the press to the first lean >= 30 deg, and aRest at +0.3 s.
"""
import json
import math
import os
import statistics as stt
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn as U  # noqa: E402

DEG = 180 / math.pi
root, arm, seeds = sys.argv[1], sys.argv[2], [int(s) for s in sys.argv[3].split(',')]


def q(v, p):
    return U.q(v, p)


turns = []
for seed in seeds:
    path = os.path.join(root, *arm.split('/'), f'big_s{seed}.jsonl')
    for script in ('hisway:sline', 'hisway:sline1'):
        for wave, rd in sorted(U.rides_of(path, script).items()):
            t = U.turn_of(rd, -1, 0.2)
            if t is None:
                continue
            O = rd.get('o', {})
            k0, sg = t['k0'], t['sg']
            stop = k0 + round(t['length'] * 60)
            rows = []
            for k in range(k0, stop + 1):
                o = O.get(k)
                if o is None:
                    continue
                lean, rail, roll = sg * o['bank'], sg * o['rail'], sg * o['roll']
                ankle = lean - roll
                rest = sg * o['aRest'] * DEG
                rows.append({'t': (k - k0) / 60, 'lean': lean, 'lag': lean - rail, 'ankle': ankle, 'rest': rest,
                             'give': ankle - rest, 'face': (lean - rail) - ankle})
            if not rows:
                continue
            band = [r for r in rows if 30 <= r['lean'] <= 45]
            med = {m: (stt.median(r[m] for r in band) if band else None) for m in ('lag', 'ankle', 'rest', 'give', 'face')}
            first30 = next((r['t'] for r in rows if r['lean'] >= 30), None)
            at03 = next((r['rest'] for r in rows if abs(r['t'] - 0.3) < 1e-6), None)
            turns.append({'key': (script, seed, wave), 'falls': t['falls'], 'press': rows[0]['rest'] if rows[0]['t'] == 0 else None,
                          'med': med, 'band': len(band), 'first30': first30, 'at03': at03})


def line(ts, f):
    v = [f(t) for t in ts]
    v = [x for x in v if x is not None]
    return f'{q(v, .5):.2f} ({q(v, .25):.2f}-{q(v, .75):.2f}; n {len(v)})' if v else '-'


falls = [t for t in turns if t['falls']]
holds = [t for t in turns if not t['falls']]
print(f'{arm}, seeds {seeds}: {len(turns)} first up turns, {len(falls)} fall, {len(holds)} hold (the registered window)\n')
print('| measure | falls | holds |')
print('| --- | --- | --- |')
print(f"| side x aRest at the press, deg | {line(falls, lambda t: t['press'])} | {line(holds, lambda t: t['press'])} |")
print(f"| side x aRest at +0.3 s, deg | {line(falls, lambda t: t['at03'])} | {line(holds, lambda t: t['at03'])} |")
print(f"| the press to the first lean >= 30 deg, s | {line(falls, lambda t: t['first30'])} | {line(holds, lambda t: t['first30'])} |")
for m, name in (('lag', 'lag'), ('ankle', 'ankle angle (bank - roll)'), ('rest', 'aRest'), ('give', "the spring's give (ankle - aRest)"), ('face', 'the face term (lag - ankle)')):
    print(f"| at a lean of 30-45 deg (each turn's median): {name} | {line(falls, lambda t: t['med'][m])} | {line(holds, lambda t: t['med'][m])} |")
