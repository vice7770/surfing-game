"""3.9k part 4's controls (REGISTRATION.md §3). Prints PASS or FAIL per control with row counts.

  python3 -I controls.py c1 <c1.jsonl> <39i flat.jsonl>
  python3 -I controls.py c2 <h1-K.jsonl> <h1-T.jsonl>
  python3 -I controls.py c3 <new.jsonl> <K0.jsonl>          (also C3b: sw/swx rows dropped from the new file)
  python3 -I controls.py c4 <c4.json> <final-seed2.json>
  python3 -I controls.py c5 <c5.txt> <duck-probe-output.txt>
"""
import json
import sys


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()]


def diff(a, b, name):
    n = min(len(a), len(b))
    bad = [i for i in range(n) if a[i] != b[i]]
    ok = len(a) == len(b) and not bad
    print(f'{name}: {"PASS" if ok else "FAIL"} - {len(a)} rows against {len(b)}; {len(bad)} unequal in the first {n}')
    for i in bad[:3]:
        ka = {k for k in set(a[i]) | set(b[i]) if a[i].get(k) != b[i].get(k)}
        print(f'  row {i} kind {a[i].get("kind")}: fields {sorted(ka)[:12]}')
        for k in sorted(ka)[:4]:
            print(f'    {k}: {a[i].get(k)!r:.80} vs {b[i].get(k)!r:.80}')
    return ok


def c1(new, ref):
    a, b = rows(new), rows(ref)
    for d in a + b:
        if d.get('kind') == 'control':
            d.pop('shift', None)
    return diff(a, b, 'C1')


def c2(k, t):
    a, b = rows(k), rows(t)
    for d in a + b:
        if d.get('kind') == 'control':
            d.pop('search', None)
    return diff(a, b, 'C2')


def strip(d):
    if d.get('kind') == 'control':
        d.pop('spinUp', None)
        d.pop('knobs', None)
    if d.get('kind') == 'done':
        d.pop('seconds', None)
    return d


def c3(new, ref, name='C3'):
    a = [strip(d) for d in rows(new) if d.get('kind') not in ('sw', 'swx')]
    b = [strip(d) for d in rows(ref)]
    return diff(a, b, name)


def c4(new, ref):
    a, b = json.load(open(new)), json.load(open(ref))
    n = sum(len(v) for v in b['results'].values())
    ok = a == b
    print(f'C4: {"PASS" if ok else "FAIL"} - {sum(len(v) for v in a["results"].values())} results against {n}; episodes {a["episodes"]}/{b["episodes"]}, abandoned {a["abandoned"]}/{b["abandoned"]}')
    if not ok:
        for name in b['results']:
            if a['results'].get(name) != b['results'][name]:
                print('  differs:', name)
    return ok


def c5(new, ref):
    a = [l.rstrip('\n') for l in open(new)]
    b = [l.rstrip('\n') for l in open(ref)]
    bad = [i for i in range(min(len(a), len(b))) if a[i] != b[i]]
    ok = len(a) == len(b) and not bad
    print(f'C5: {"PASS" if ok else "FAIL"} - {len(a)} lines against {len(b)}; {len(bad)} unequal')
    for i in bad[:6]:
        print(f'  {a[i]}\n  {b[i]}')
    return ok


if __name__ == '__main__':
    mode, new, ref = sys.argv[1:4]
    {'c1': c1, 'c2': c2, 'c3': c3, 'c4': c4, 'c5': c5}[mode](new, ref)
