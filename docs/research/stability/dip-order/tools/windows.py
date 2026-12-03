"""3.8q (3.8n's, copied unchanged): 3.8n: the chain by window, an arm against braced on the same rides (paired medians of each ride's window mean, n, up/down).

usage: [GROUP=big] [STANCES=compress,none] [WINS=1.0,1.2,1.4,1.7,2.0,2.3,2.6] python3 -I windows.py <arm dir> <braced dir>
Per window [a, b) of tS: the feet's load (w.lL, N), the legs' depth (w.lr negated, m) and their rate (w.lrr, m/s, + up), the rider's moment as the balance predicts it (o.pM x side, N m), the lean asked (o.ask) and the reference's bank (o.rBank, the lean sent as tracked, deg), the yaw
rate toward the steer (f.yaw x side, deg/s), the board's rail and the body's bank toward the steer (o.rail, o.bank x side,
deg), and the heading gained in the window (o.hdg, deg). Frames within 0.25 s of either ride's fall are dropped; a window
counts for a ride only when both rides have at least half its frames.
"""
import json
import os
import statistics as st
import sys

GROUP = os.environ.get('GROUP', 'big')
STANCES = os.environ.get('STANCES', 'compress,none').split(',')
WINS = [float(x) for x in os.environ.get('WINS', '1.0,1.2,1.4,1.7,2.0,2.3,2.6').split(',')]


def load(d):
    fell, R = {}, {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            fell[r['id']] = r['fellAt'] if r['fell'] else None
    for s in (1, 2, 3):
        p = f'{d}/{GROUP}_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            k = line[9:11]
            if k not in ('f"', 'o"', 'w"'):
                continue
            if k == 'f"' and '"ph":"standing"' not in line:
                continue
            r = json.loads(line)
            if not (r['script'].endswith(':left') or r['script'].endswith(':right')):
                continue
            key = f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}'
            n = round(r['tS'] * 60)
            row = R.setdefault(key, {}).setdefault(n, {})
            if k == 'f"':
                row['yaw'] = r.get('yaw')
            elif k == 'o"':
                row.update(rail=r['rail'], bank=r['bank'], hdg=r['hdg'], pM=r.get('pM'), ask=r.get('ask'), rBank=r.get('rBank'))
            else:
                row.update(load=r['lL'], depth=-r['lr'] if r['lr'] is not None else None, rate=r['lrr'])
    return fell, R


def side(k):
    return 1 if k.endswith(':left') else -1


def window(R, fell, k, a, b):
    rows = R.get(k, {})
    ns = [n for n in range(round(a * 60), round(b * 60)) if n in rows and (fell.get(k) is None or n / 60 < fell[k] - 0.25)]
    if len(ns) < (b - a) * 30:
        return None
    out = {}
    for f, sg in (('load', 0), ('depth', 0), ('rate', 0), ('yaw', 1), ('rail', 1), ('bank', 1), ('pM', 1), ('ask', 1), ('rBank', 1)):
        xs = [rows[n][f] * (side(k) if sg else 1) for n in ns if rows[n].get(f) is not None]
        out[f] = st.mean(xs) if xs else None
    h0, h1 = rows.get(ns[0], {}).get('hdg'), rows.get(ns[-1], {}).get('hdg')
    out['gain'] = side(k) * ((h1 - h0 + 180) % 360 - 180) if h0 is not None and h1 is not None else None
    return out


arm, ref = sys.argv[1], sys.argv[2]
fa, A = load(arm)
fb, B = load(ref)
fell = {k: min([x for x in (fa.get(k), fb.get(k)) if x is not None], default=None) for k in set(fa) | set(fb)}
print(f'== {arm} against {ref}: windows {WINS}')
for s in STANCES:
    ks = [k for k in B if k.split(':')[3] == s and k in A]
    print(f'  {s} ({len(ks)} rides)')
    for a, b in zip(WINS, WINS[1:]):
        parts = []
        for f in os.environ.get('FIELDS', 'load,depth,rate,yaw,rail,bank,gain').split(','):
            d, own = [], []
            for k in ks:
                x, y = window(B, fell, k, a, b), window(A, fell, k, a, b)
                if x and y and x[f] is not None and y[f] is not None:
                    d.append(y[f] - x[f])
                    own.append(y[f])
            if d:
                parts.append(f'{f} {st.median(own):.3g} ({st.median(d):+.3g}; {sum(v > 0 for v in d)}/{sum(v < 0 for v in d)})')
        print(f'    tS {a:.1f}-{b:.1f}: ' + ' | '.join(parts))
