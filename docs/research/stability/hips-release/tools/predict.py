"""3.8k registration: A1's full report predicted from 3.8i's E-twist-drop full report (`exitTwist=2`, every stance) and the
braced baseline. With the stance held from tS 0.2 to the end, the switch's code path on a Compress or Crouch steer ride is
the knob's, tick for tick, and on every other ride it does nothing; so A1 = E-twist-drop's ride on `*:compress:left|right`
and `*:crouch:left|right`, braced's on the rest. Applies the report's own regression rule (`scripts/stability-report.ts`
`compare`) against the braced baseline and the old normal, and pairs the ground course toward the steer by tS 2.5 on the
Big Compress turns (the report's `f` rows: `crs`, world deg; braced's raw rows from 3.8j's switch-off full report).

usage: python3 -I predict.py <baseline-full.json> <old baseline json> <38i full-twdrop dir> <38j full-off dir>
"""
import json
import statistics
import sys

base_path, old_path, tw_dir, off_dir = sys.argv[1:5]
base = json.load(open(base_path))
old = json.load(open(old_path))
tw = {r['id']: r for r in map(json.loads, open(f'{tw_dir}/rides.jsonl'))}
DEEP = ('compress:left', 'compress:right', 'crouch:left', 'crouch:right')
pred = []
for b in base['rides']:
    take = b['id'].endswith(DEEP)
    pred.append(dict(tw[b['id']]) if take else dict(b))


def compare(rides, baseline, label):
    now = {r['id']: r for r in rides}
    fail, better, notes = [], [], []
    for b in baseline['rides']:
        c = now.get(b['id'])
        lasted = b['stood'] and not b['fell'] and not b['cut']
        if lasted and (not c or not c['stood'] or c['fell']):
            fail.append(f"{b['id']}: lasted, now falls at {c and c['fellAt']} ({c and c['cause']})")
        if not c:
            continue
        if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - 0.1:
            fail.append(f"{b['id']}: lowest {c['lowest']:.3f} against {b['lowest']:.3f}")
        if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] > b['lowest'] + 0.1:
            better.append(f"{b['id']}: lowest {c['lowest']:.3f} against {b['lowest']:.3f}")
        if b['fell'] and c['stood'] and not c['fell'] and not c['cut']:
            better.append(f"{b['id']}: now lasts")
        elif b['fell'] and c['fell'] and c['fellAt'] > b['fellAt'] + 0.25:
            better.append(f"{b['id']}: later {c['fellAt']:.2f} against {b['fellAt']:.2f}")
        elif b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - 0.25:
            (fail if c['cause'] == 'balance' else notes).append(f"{b['id']}: sooner {c['fellAt']:.2f} against {b['fellAt']:.2f} ({c['cause']})")
    print(f'\n## against {label}')
    for g in ('tw-catch', 'tw-ride', 'med', 'big'):
        cnt = lambda rs: sum(1 for r in rs if r['group'] == g and r['fell'] and r['cause'] == 'balance')
        print(f'{g}: balance {cnt(rides)} / {cnt(baseline["rides"])}')
    for st in ('none', 'compress', 'crouch', 'snap'):
        cnt = lambda rs: sum(1 for r in rs if r['group'] == 'big' and r['script'] in (f'{st}:left', f'{st}:right') and r['fell'] and r['cause'] == 'balance')
        print(f'  big {st} steer: balance {cnt(rides)} / {cnt(baseline["rides"])}')
    lost = [x for x in fail if 'lasted' in x]
    print(f'line 3 (lasting lost): {len(lost)}', *lost, sep='\n  ')
    print(f'regressions: {len(fail)}', *fail, sep='\n  ')
    print(f'improvements: {len(better)}', *better, sep='\n  ')
    print(f'other: {len(notes)}', *notes, sep='\n  ')


compare(pred, base, 'braced (baseline-full.json)')
compare(pred, old, 'the old normal (2026-11-25)')


def courses(d):
    out = {}
    for s in (1, 2, 3):
        for line in open(f'{d}/big_s{s}.jsonl'):
            if '"kind":"f"' not in line:
                continue
            f = json.loads(line)
            key = f"big:s{s}:w{f['wave']}:{f['script']}"
            out.setdefault(key, {})[round(f['tS'] * 60)] = f
    return out


C_tw, C_off = courses(tw_dir), courses(off_dir)
for t_at in (2.0, 2.5, 3.0):
    diffs = []
    for key, rows in C_off.items():
        if not key.endswith(('compress:left', 'compress:right')):
            continue
        a, b = rows, C_tw.get(key, {})
        k0, k1 = 60, round(t_at * 60)
        if k0 in a and k1 in a and k0 in b and k1 in b and a[k1]['at'] and b[k1]['at']:
            side = 1 if key.endswith('left') else -1
            da = (a[k1]['crs'] - a[k0]['crs'] + 180) % 360 - 180
            db = (b[k1]['crs'] - b[k0]['crs'] + 180) % 360 - 180
            # toward the steer: left = steer +1 = course toward +x (the report's sign: crs grows); checked on the rows below.
            diffs.append(side * (db - da))
    if diffs:
        print(f'\ncourse change toward the steer from tS 1.0 to {t_at}, A1 (=E-twist-drop) less braced, Big Compress turns up in both: '
              f'n {len(diffs)}, median {statistics.median(diffs):+.2f} deg, up {sum(d > 0 for d in diffs)}, down {sum(d < 0 for d in diffs)}')
