"""3.9q phase 2, `rail`'s exit check (REGISTRATION.md amendment G.4): on b1, the rail toward the steer at the release + 0.25 s
(tS 2.25, `o.rail`; left turns as read, right negated, as 3.9l's readers), each arm against A0 on matched rides (same id and
standSea, both standing on that frame). Passes when the Compress paired median (arm - A0) is within +-2 deg. The other
stances, and tS 2.0 and 2.5, reported.

usage: [SEEDS=1,2,3] python3 -I exitchk.py <bench dir> <base> <arm> [<arm> ...]
"""
import json
import os
import statistics as stt
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
bench, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]
TICKS = (120, 135, 150)


def load(v):
    rail, sea = {}, {}
    for s in SEEDS:
        p = f'{bench}/{v}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                sc = r['script']
                if not (sc.endswith(':left') or sc.endswith(':right')):
                    continue
                k = round(r['tS'] * 60)
                if k in TICKS:
                    rail[(s, r['wave'], sc, k)] = (1 if sc.endswith(':left') else -1) * r['rail']
            elif line.startswith('{"kind":"summary"'):
                r = json.loads(line)
                sea[(s, r['wave'], r['script'])] = r.get('standSea')
    return rail, sea


b_rail, b_sea = load(base)
for arm in arms:
    a_rail, a_sea = load(arm)
    print(f'\n{arm} against {base} (seeds {SEEDS}): the rail toward the steer, paired (arm - base), median (n; base median)')
    for stance in ('none', 'compress', 'crouch', 'snap'):
        cells = []
        for k in TICKS:
            d, bv = [], []
            for key, v in a_rail.items():
                s, w, sc, kk = key
                if kk != k or not sc.startswith(stance + ':'):
                    continue
                if key in b_rail and a_sea.get((s, w, sc)) is not None and a_sea.get((s, w, sc)) == b_sea.get((s, w, sc)):
                    d.append(v - b_rail[key])
                    bv.append(b_rail[key])
            cells.append(f'tS {k / 60:.2f}: {stt.median(d):+.2f} ({len(d)}; base {stt.median(bv):.1f})' if d else f'tS {k / 60:.2f}: -')
        print(f'- {stance}: ' + '; '.join(cells))
    d = [v - b_rail[key] for key, v in a_rail.items() if key[3] == 135 and key[2].startswith('compress:') and key in b_rail
         and a_sea.get(key[:3]) is not None and a_sea.get(key[:3]) == b_sea.get(key[:3])]
    if d:
        m = stt.median(d)
        print(f'- **exit check (Compress, tS 2.25): median {m:+.2f} deg on {len(d)} pairs -> {"passes" if abs(m) <= 2 else "fails"}**')
