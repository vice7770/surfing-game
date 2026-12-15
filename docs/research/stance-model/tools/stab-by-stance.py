# Reader for the stance-model design (reads saved files only; runs no game).
# The stability report's rides from 3.9v phase 2 (2026-12-14), split by stance.
# Usage: python3 -I stab-by-stance.py <scratch>/39v/runs/p2/stab/full-off/rides.jsonl [more rides.jsonl ...]
# Each file is one row per ride with the report's own fields. The address is the stability tool's
# (braced legs; no dry legs, flows, front pump, reverse dip or climb switch), with fastRail=on in full-on.
# Printed per group, stance and drive: rides, stood, lasted 5 s; falls by cause; the balance falls' time;
# the lowest reserve (all stood / lasting); course at +0.5 and +1.0 s after the steer starts; peak yaw; the stand's speed.
import json, sys, statistics as st
def med(v):
    v = [x for x in v if x is not None]
    return None if not v else round(st.median(v), 2)
def rng(v):
    v = [x for x in v if x is not None]
    return None if not v else (round(min(v), 2), round(max(v), 2))
for path in sys.argv[1:]:
    rides = [json.loads(l) for l in open(path) if l.strip()]
    print('==', '/'.join(path.split('/')[-2:]), len(rides), 'rides')
    groups = {}
    for r in rides:
        s = r['script']
        stance = s.split(':')[0] if ':' in s else s
        drive = 'steer' if (':left' in s or ':right' in s) else ('straight' if ':straight' in s else s)
        groups.setdefault((r['group'], stance, drive), []).append(r)
    print('group stance drive | n stood lasted | bal wave ww | balFellAt med (range) | lowest med all / lasting | course05 med, course10 med (n) | yawPeak med | standVW med')
    for k in sorted(groups):
        g = groups[k]
        stood = [r for r in g if r.get('stood')]
        lasted = [r for r in stood if not r.get('fell') and not r.get('cut')]
        bal = [r for r in stood if r.get('fell') and r.get('cause') == 'balance']
        wave = [r for r in stood if r.get('fell') and r.get('cause') == 'wave']
        ww = [r for r in stood if r.get('fell') and r.get('cause') == 'whitewater']
        c10 = [r.get('course10') for r in stood if r.get('course10') is not None]
        print(k[0], k[1], k[2], '|', len(g), len(stood), len(lasted), '|', len(bal), len(wave), len(ww), '|',
              med([r.get('fellAt') for r in bal]), rng([r.get('fellAt') for r in bal]), '|',
              med([r.get('lowest') for r in stood]), '/', med([r.get('lowest') for r in lasted]), '|',
              med([r.get('course05') for r in stood]), med(c10), '(%d)' % len(c10), '|',
              med([r.get('yawPeak') for r in stood]), '|', med([r.get('standVW') for r in stood]))
