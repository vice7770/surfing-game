"""3.8g: the edge cell as a cause, ride by ride. The deep turns (Compress and Crouch pooled) up at tS 2.0 in both runs, s1 w9
apart; the edge cell = the board's roll >= 25 deg and the rider's moment M = -g qRid >= 70 N m at tS 2.0 (p18d's reading);
a fall after the release = a balance fall in (2.0, 3.5). For the reference's cell rides: where the run's rides are at tS 2.0
(in or out of the cell) and whether each falls after the release in both runs; and the same for the reference's rides
outside the cell. usage: python3 -I cell.py <run> <ref>"""
import json, sys, collections
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    A = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'script' not in x or abs(x['tS'] - 2.0) > 0.009: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            g = 1 if p[1] == 'left' else -1
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'
            if x['kind'] == 'o': A[k]['roll'] = g * x['roll']
            else: A[k]['M'] = -g * x['qRid']
    return L, A
def state(L, A, k):
    r = L.get(k); a = A.get(k, {})
    if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or 'roll' not in a or 'M' not in a: return None
    return (a['roll'] >= 25 and a['M'] >= 70, bool(r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5), a['roll'], a['M'])
(Lr, Ar), (Lf, Af) = load(sys.argv[1]), load(sys.argv[2])
keys = sorted(k for k in Af if ':s1:w9:' not in k and state(Lf, Af, k) and state(Lr, Ar, k))
for inref in (True, False):
    ks = [k for k in keys if state(Lf, Af, k)[0] == inref]
    t = collections.Counter((state(Lr, Ar, k)[0], state(Lf, Af, k)[1], state(Lr, Ar, k)[1]) for k in ks)
    print(f"the reference's rides {'IN' if inref else 'OUT OF'} the cell (up at 2.0 in both): {len(ks)}")
    for incell in (True, False):
        sub = [k for k in ks if state(Lr, Ar, k)[0] == incell]
        print(f"  run {'in' if incell else 'out of'} the cell: {len(sub)}; falls after the release: ref {sum(state(Lf, Af, k)[1] for k in sub)}, run {sum(state(Lr, Ar, k)[1] for k in sub)}")
        if inref and not incell:
            for k in sub:
                a, b = state(Lf, Af, k), state(Lr, Ar, k)
                print(f"    {k}: ref roll {a[2]:.1f} M {a[3]:.0f} {'falls' if a[1] else 'lasts'} -> run roll {b[2]:.1f} M {b[3]:.0f} {'falls' if b[1] else 'lasts'}")
gone = [k for k in Af if ':s1:w9:' not in k and state(Lf, Af, k) and not state(Lr, Ar, k)]
print(f"up at 2.0 in the reference but not in the run: {len(gone)}: {gone}")
new = [k for k in Ar if ':s1:w9:' not in k and state(Lr, Ar, k) and not state(Lf, Af, k)]
print(f"up at 2.0 in the run but not in the reference: {len(new)}: {new}")
