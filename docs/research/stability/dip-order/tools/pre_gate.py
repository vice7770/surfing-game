"""3.8q, before registration: E3 (D1 with a speed gate) composed from 3.8n's rows. E3 is D1 on a ride whose board speed through
the water at the stick's onset (o.vS at tS 1.0, the rider's own `speed`) is at least GATE, and braced on every other ride, so
its fates and headings follow from 3.8n's D1 and braced rows ride by ride (a prediction; E3's own rows check it).
usage: GATE=7.5 python3 -I pre_gate.py <38n dir>"""
import json, os, statistics as st, sys
A, GATE = sys.argv[1], float(os.environ.get('GATE', 7.5))
def side(k): return 1 if k.endswith(':left') else -1 if k.endswith(':right') else 0
def load(d, grp):
    lab = {json.loads(l)['id']: json.loads(l) for l in open(f'{d}/rides.jsonl')}
    o = {}
    for s in (1, 2, 3):
        for line in open(f'{d}/{grp}_s{s}.jsonl'):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line); o.setdefault(f'{grp}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
    return lab, o
def lasts(l): return bool(l) and l.get('stood') and not l['fell'] and not l.get('cut')
def H(o, k, t):
    a, b = o.get(k, {}).get(60), o.get(k, {}).get(round(t * 60))
    return None if a is None or b is None else side(k) * ((b['hdg'] - a['hdg'] + 180) % 360 - 180)
for bench, grp, rel in (('b1', 'big', 2.0), ('b2', 'big', 3.0), ('m8', 'med', 2.0)):
    bl, bo = load(f'{A}/runs/{bench}/braced', grp)
    dl, do = load(f'{A}/runs/{bench}/D1', grp)
    pick = {k: (dl, do) if (bo.get(k, {}).get(60) or {}).get('vS', 0) >= GATE else (bl, bo) for k in bl}
    el = {k: pick[k][0].get(k) for k in bl}
    stance = 'compress' if grp == 'big' else 'hisway'
    ks = [k for k in bl if k.split(':')[3] == stance and side(k)]
    vs = sorted((bo[k][60]['vS'], k) for k in ks if 60 in bo.get(k, {}))
    fired = [k for k in ks if pick[k][0] is dl]
    f1 = sum(1 for k in ks if el[k] and el[k].get('fell') and el[k]['cause'] == 'balance')
    fb = sum(1 for k in ks if bl[k].get('fell') and bl[k]['cause'] == 'balance')
    fd = sum(1 for k in ks if dl[k].get('fell') and dl[k]['cause'] == 'balance')
    d = [H(pick[k][1], k, 2.5) - H(bo, k, 2.5) for k in ks if H(pick[k][1], k, 2.5) is not None and H(bo, k, 2.5) is not None]
    lost = [k for k in bl if lasts(bl[k]) and not lasts(el[k])]
    print(f'== {bench}: GATE {GATE} m/s; {stance} turns {len(ks)}, the dip fires on {len(fired)}; onset speeds ' + ' '.join(f'{v:.2f}' for v, _ in vs))
    print(f'  balance falls: E3 {f1}, braced {fb}, D1 {fd}; H by tS 2.5 paired median {st.median(d) if d else float("nan"):+.2f} '
          f'(n {len(d)}, up {sum(x > 1e-9 for x in d)}, down {sum(x < -1e-9 for x in d)}, zero {sum(abs(x) <= 1e-9 for x in d)}); lost {len(lost)} {lost}')
    if grp == 'med':
        for k in sorted(ks):
            if bl[k].get('fell') and el[k] and el[k].get('fell') and el[k]['fellAt'] <= bl[k]['fellAt'] - 0.25:
                print(f'  sooner by >= 0.25 s: {k} {bl[k]["cause"]} {bl[k]["fellAt"]:.2f} -> {el[k]["cause"]} {el[k]["fellAt"]:.2f}')
