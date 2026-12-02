"""3.8j: each regression line of a full report against a reference run, with what the report's own f rows show beside it.

usage: python3 -I regs.py <run dir> <reference dir>   (each a full report's --out: rides.jsonl and the ride files)

A regression (CLAUDE.md, the stability system): a ride that lasted its hold and now falls; a balance fall 0.25 s or more
sooner; a lowest reserve more than 0.10 lower. For each: the two fates, the lowest reserve and when, the speed through the
water (vW) at the stand and at tS 1, 2, 3 and 4, the course change by tS 1.5 and 2.0 (the report's), and the yaw peak.
"""
import json
import os
import sys


def rides(d):
    return {json.loads(l)['id']: json.loads(l) for l in open(os.path.join(d, 'rides.jsonl'))}


def frames(d, rid):
    """The f rows of one ride: the test wave's own file, or the Canyon process's file filtered by wave and script."""
    group, rest = rid.split(':', 1)
    if group.startswith('tw-'):
        path = os.path.join(d, rid.replace(':', '_') + '.jsonl')
        return [json.loads(l) for l in open(path) if l.startswith('{"kind":"f"')] if os.path.exists(path) else []
    seed, wave, script = rest.split(':', 2)
    path = os.path.join(d, f'{group}_{seed}.jsonl')
    out = []
    for l in open(path):
        if l.startswith('{"kind":"f"'):
            r = json.loads(l)
            if r.get('script') == script and f'w{r.get("wave")}' == wave:
                out.append(r)
    return out


def at(fs, t):
    c = [f for f in fs if f.get('tS') is not None and abs(f['tS'] - t) < 0.009]
    return c[0] if c else None


def fate(r):
    if not r['stood']:
        return 'no stand'
    if r['fell']:
        return f'{r["cause"]} at {r["fellAt"]:.2f}'
    return 'cut' if r.get('cut') else 'lasts'


def main(run, ref):
    a, b = rides(run), rides(ref)
    regs = []
    for k, r in b.items():
        if k not in a or not r['stood'] or not a[k]['stood']:
            continue
        x = a[k]
        lost = not r['fell'] and not r.get('cut') and x['fell']
        sooner = r['fell'] and x['fell'] and r['cause'] == 'balance' and x['cause'] == 'balance' and x['fellAt'] <= r['fellAt'] - 0.25
        lower = r['lowest'] is not None and x['lowest'] is not None and x['lowest'] < r['lowest'] - 0.10
        if lost or sooner or lower:
            regs.append((k, 'lasting -> falls' if lost else 'balance 0.25 s sooner' if sooner else 'lowest reserve 0.10 lower'))
    print(f'{len(regs)} regression lines')
    for k, why in sorted(regs):
        x, r = a[k], b[k]
        fa, fb = frames(run, k), frames(ref, k)
        def low_at(fs):
            s = [f for f in fs if isinstance(f.get('res'), (int, float))]
            return min(s, key=lambda f: f['res'])['tS'] if s else None
        def v(fs, t):
            f = at(fs, t)
            return f'{f["vW"]:.2f}' if f and f.get('vW') is not None else '  -  '
        print(f'- {k}: {why}. run {fate(x)}, lowest {x["lowest"]} at {low_at(fa)}; reference {fate(r)}, lowest {r["lowest"]} at {low_at(fb)}')
        print(f'    vW at the stand/1/2/3/4 s: run {v(fa, 0)} {v(fa, 1)} {v(fa, 2)} {v(fa, 3)} {v(fa, 4)} | reference {v(fb, 0)} {v(fb, 1)} {v(fb, 2)} {v(fb, 3)} {v(fb, 4)}'
              + (f' | course by 1.5/2.0 s: run {x.get("course05")}/{x.get("course10")} reference {r.get("course05")}/{r.get("course10")}; yaw peak run {x.get("yawPeak")} reference {r.get("yawPeak")}' if x.get('course05') is not None or r.get('course05') is not None else ''))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
