"""3.8e: the edge's chain on the rides it acted on, paired with the reference run on the same ride (seed, wave, script).

usage: [TIMES=1.8,1.9,...] [STANCES=compress,crouch] python3 -I chain.py <run dir> <ref dir>
Per time (tS, the frame within 0.009 s), the median over the rides the edge acted on (edOn = 1 on any frame) and up at
that time in both, of run - ref, toward the steer: the lean sent (mS less the cut edC, deg), the body's bank (deg), the
board's roll (deg), the ankle's rest aRest (deg), the rider's moment M = -side x qRid (N m), the board's yaw rate
(the w row's 'turn', deg/s), the heading since tS 1.0 (deg); in brackets the run's own median and the reference's.
"""
import json, os, sys, collections, statistics as st
TIMES = [float(x) for x in os.environ.get('TIMES', '1.7,1.8,1.85,1.9,1.95,2.0,2.05,2.1,2.15,2.2,2.3,2.4,2.5').split(',')]
STANCES = tuple(os.environ.get('STANCES', 'compress,crouch').split(','))
D = 57.29578
def load(d):
    R = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'script' not in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in STANCES or p[1] not in ('left', 'right'): continue
            g = 1 if p[1] == 'left' else -1
            fr = R[(s, x['wave'], x['script'])].setdefault(round(x['tS'] * 60), {})
            if x['kind'] == 'o':
                sent = g * (x.get('mS') or x['ask']) - (x.get('edC') or 0)
                fr.update(sent=sent, bank=g * x['bank'], roll=g * x['roll'], rest=g * x['aRest'] * D, hdg=x['hdg'], on=x.get('edOn', 0), g=g)
            else:
                fr.update(M=-g * x['qRid'], yaw=g * x['turn'] * D)
    return R
A, B = load(sys.argv[1]), load(sys.argv[2])
acted = [k for k, fr in A.items() if any(f.get('on') == 1 for f in fr.values())]
print(f'# {os.path.basename(sys.argv[1])} - {os.path.basename(sys.argv[2])}: {len(acted)} rides the edge acted on ({",".join(STANCES)})\n')
print('| tS | lean sent | bank | roll | ankle rest | M | yaw rate | H since 1.0 | n |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for t in TIMES:
    i = round(t * 60)
    cols = collections.defaultdict(list); own = collections.defaultdict(list); ref = collections.defaultdict(list)
    n = 0
    for k in acted:
        a, b = A[k].get(i), B.get(k, {}).get(i)
        a0, b0 = A[k].get(60), B.get(k, {}).get(60)
        if not a or not b or 'M' not in a or 'M' not in b or not a0 or not b0: continue
        n += 1
        g = a['g']
        a = dict(a, H=g * (((a['hdg'] - a0['hdg']) + 180) % 360 - 180)); b = dict(b, H=g * (((b['hdg'] - b0['hdg']) + 180) % 360 - 180))
        for f in ('sent', 'bank', 'roll', 'rest', 'M', 'yaw', 'H'):
            cols[f].append(a[f] - b[f]); own[f].append(a[f]); ref[f].append(b[f])
    m = lambda v: f'{st.median(v):+.1f}' if v else '-'
    print(f'| {t:.2f} | ' + ' | '.join(f'{m(cols[f])} ({m(own[f])}; {m(ref[f])})' for f in ('sent', 'bank', 'roll', 'rest', 'M', 'yaw', 'H')) + f' | {n} |')
