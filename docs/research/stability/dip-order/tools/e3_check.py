"""3.8q: E3's rows against the composition the registration predicted (§0, §5): each ride of E3 equal, on every shared field of
its f and o rows, to D1's ride when the board's speed through the water at the onset (braced's o.vS at tS 1.0) is at least
GATE, and to braced's otherwise. usage: GATE=7.5 [GROUP=big] python3 -I e3_check.py <bench dir>   (holds E3/, D1/, braced/)"""
import json, os, sys
B, GATE, GROUP = sys.argv[1], float(os.environ.get('GATE', 7.5)), os.environ.get('GROUP', 'big')
def rows(d, s):
    out = {}
    for line in open(f'{d}/{GROUP}_s{s}.jsonl'):
        if line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"'):
            r = json.loads(line)
            out.setdefault((r['wave'], r['script']), {})[(r['kind'], r['tS'], r.get('ph'))] = r
    return out
tot = {'D1': [0, 0], 'braced': [0, 0]}
bad = []
for s in (1, 2, 3):
    e, d, b = rows(f'{B}/E3', s), rows(f'{B}/D1', s), rows(f'{B}/braced', s)
    for key, er in e.items():
        br = b.get(key, {})
        v0 = next((r['vS'] for (k, t, _), r in br.items() if k == 'o' and abs(t - 1.0) < 1e-6), None)
        ref = 'D1' if v0 is not None and v0 >= GATE else 'braced'
        rr = (d if ref == 'D1' else b).get(key, {})
        same = set(er) == set(rr) and all(all(er[k][f] == rr[k][f] for f in er[k] if f in rr[k]) for k in er)
        tot[ref][0] += 1; tot[ref][1] += same
        if not same: bad.append(f's{s}:w{key[0]}:{key[1]} (onset {v0}, against {ref})')
for ref, (n, ok) in tot.items():
    print(f'E3 rides equal to {ref}\'s ride (f and o rows, every shared field): {ok} of {n}')
print('differing: ' + ('; '.join(bad) if bad else 'none'))
