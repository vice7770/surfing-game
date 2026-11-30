#!/usr/bin/env python3
"""3.7c's registered score (README §0.2), in Python, and the check the coordinator asked for: today's game against 3.7b's
fold A reflex under it, on fold A's 24 training rides (its search rides) and on seed 3's 12 fresh test rides.

    python3 -I score.py <37b scratch dir>
"""
import glob, json, os, sys

H = os.path.dirname(os.path.abspath(__file__))
COORD = {c['id']: c for c in json.load(open(f'{H}/results/coordinator-cases.json'))['cases']}
LAB = {c['id']: c for c in json.load(open(f'{H}/results/cases-36y.json'))['cases']}


def need(cid):
    c = COORD[cid]
    return c['H'] if c['H'] is not None else 0.5 * c['target']


def score(cid, o):
    """o: stood, lasts, fellAt, h25, v25, lowest (3.6x's outcome fields)."""
    if not o.get('stood', True) or o.get('lowest') is None: return -1
    if not o['lasts']: return 100 * (o['fellAt'] or 0) + o['lowest']
    q = 0 if o.get('h25') is None else max(0.0, min(1.0, o['h25'] / need(cid)))
    if q >= 1 and o.get('v25') is not None: return (4000 if o['v25'] >= COORD[cid]['guard'] else 2000) + o['h25'] + 0.001 * o['lowest']
    return 100 * (1 + 4 * q) + o['lowest']


def today(cid):
    c = LAB[cid]
    return {'stood': True, 'lasts': c['lasts'], 'fellAt': c['fellAt'], 'h25': c['H'], 'v25': c['V'], 'lowest': c['lowest']}


if __name__ == '__main__':
    D = sys.argv[1]
    def control(p):
        with open(p) as f:
            for l in f:
                if l.startswith('{"kind":"control"'): return json.loads(l)
    best = json.load(open(f'{D}/fA/best-A.json'))
    train = []
    for p in sorted(glob.glob(f'{D}/fA/s*.jsonl')):
        seed = control(p)['seed']
        for l in open(p):
            if l.startswith('{"kind":"ride"'):
                o = json.loads(l)
                if o['gen'] == best['gen'] and o['k'] == best['k']: train.append((f"big:s{seed}:w{o['wave']}:{o['script']}", o))
    test = []
    for p in sorted(glob.glob(f'{D}/testA/s3w*.jsonl')):
        for l in open(p):
            if l.startswith('{"kind":"replay"') and '"tag":"A@compress:' in l and 'straight' not in l:
                o = json.loads(l); test.append((f"big:s3:w{o['wave']}:{o['script']}", o))
    for name, rows in (('fold A training (24, in sample)', train), ('seed 3 test (12, fresh)', test)):
        rows.sort(key=lambda r: LAB[r[0]]['n'])
        st = sr = 0; worse = 0
        print(f'{name}:')
        for cid, o in rows:
            a, b = score(cid, today(cid)), score(cid, o)
            st += a; sr += b; worse += b < a
            print(f"  {cid}: Hreq {need(cid):.1f}; today {LAB[cid]['today']} H {LAB[cid]['H']} -> {a:.1f}; 3.7b A: {'lasts' if o['lasts'] else 'falls at %.2f' % o['fellAt']} H {o['h25']} -> {b:.1f}")
        print(f'  sum: today {st:.1f}, 3.7b fold A {sr:.1f}; the reflex scores below today on {worse} of {len(rows)} cases\n')
