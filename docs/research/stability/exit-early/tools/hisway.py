"""3.8u: rule 5 on his way steered (m8; REGISTRATION.md §5), 3.8q's `rule5.py` with the round's speed line. Per arm against
its base on the same sea, seed, wave and script: the steered rides' falls by cause, lasting rides lost and gained, and every
balance fall 0.25 s or more sooner than the base's (or on a ride lasting with the base), with the board's speed through the
water (`o.vS`) 0.25 s before it; those at 3 m/s or more break rule 5, those below are counted apart ("Physics decides").
Also the paired heading toward the steer by tS 2.5 and the unsteered `hisway` rides (equal to the base row for row?).

usage: python3 -I hisway.py <m8 dir> <base> <arm> [<arm> ...]
"""
import json
import os
import sys

# 3.9e: rule 5 under his ruling 4 counts falls with the board at 3.5 m/s or more.
V5 = float(os.environ.get('V5', 3.5))

d, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]


def load(a):
    lab = {}
    for line in open(f'{d}/{a}/rides.jsonl'):
        r = json.loads(line)
        lab[r['id']] = r
    o = {}
    for s in (1, 2, 3):
        for line in open(f'{d}/{a}/med_s{s}.jsonl'):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                o.setdefault(f'med:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
    return lab, o


def vs(o, k, t):
    rows = o.get(k, {})
    n = max([x for x in rows if x <= round(t * 60)], default=None)
    return None if n is None else rows[n]['vS']


def H(o, k, t):
    rows = o.get(k, {})
    a, b = rows.get(60), rows.get(round(t * 60))
    if a is None or b is None:
        return None
    sd = 1 if k.endswith(':left') else -1
    return sd * ((b['hdg'] - a['hdg'] + 180) % 360 - 180)


def lasts(r):
    return bool(r) and r.get('stood') and not r['fell'] and not r.get('cut')


bl, bo = load(base)
steered = sorted(k for k in bl if k.endswith(':hisway:left') or k.endswith(':hisway:right'))
plain = sorted(k for k in bl if k.endswith(':hisway'))
for a in [base] + arms:
    lab, _ = load(a)
    ks = [k for k in steered if lab.get(k, {}).get('stood')]
    by = {}
    for k in ks:
        c = lab[k]['cause'] if lab[k]['fell'] else ('cut' if lab[k].get('cut') else 'lasts')
        by[c] = by.get(c, 0) + 1
    b5 = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] <= 5)
    print(f'{a:6s} steered: {len(ks)} stood; ' + ', '.join(f'{c} {n}' for c, n in sorted(by.items())) + f'; balance by 5 s {b5}')
print()
for a in arms:
    lab, o = load(a)
    lost = [k for k in steered if lasts(bl.get(k)) and not lasts(lab.get(k))]
    won = [k for k in steered if bl.get(k, {}).get('stood') and not lasts(bl.get(k)) and lasts(lab.get(k))]
    sooner, later, crawl = [], 0, []
    for k in steered:
        r, b = lab.get(k), bl.get(k)
        if not (r and b and r.get('stood') and b.get('stood')):
            continue
        tb = b['fellAt'] if b['fell'] else 99.0
        if r['fell'] and r['cause'] == 'balance' and r['fellAt'] <= tb - 0.25:
            v = vs(o, k, r['fellAt'] - 0.25)
            line = f'{k} {b["cause"] if b["fell"] else "lasts"} {tb:.2f} -> balance {r["fellAt"]:.2f} (vS 0.25 s before {v}; base {vs(bo, k, tb - 0.25) if b["fell"] else "-"})'
            (sooner if v is not None and v >= V5 else crawl).append(line)
        elif b['fell'] and b['cause'] == 'balance' and (not r['fell'] or r['fellAt'] >= tb + 0.25):
            later += 1
    h = [H(o, k, 2.5) - H(bo, k, 2.5) for k in steered if H(o, k, 2.5) is not None and H(bo, k, 2.5) is not None]
    h.sort()
    print(f'-- {a} against {base}: lasting lost {len(lost)} {lost}, gained {len(won)}; balance falls 0.25 s or more sooner at >= {V5} m/s: {len(sooner)} (rule 5 '
          + ('met' if not sooner else 'MISSED') + f'); sooner below 3 m/s: {len(crawl)}; later: {later}; H by tS 2.5 median {h[len(h) // 2] if h else float("nan"):+.2f} (n {len(h)}, up {sum(x > 1e-9 for x in h)})')
    for x in sooner:
        print('   ', x)
    for x in crawl:
        print('    (crawl)', x)
