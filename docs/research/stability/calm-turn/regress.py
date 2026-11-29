#!/usr/bin/env python3
"""3.6u: the full reports' regressions, each with what the rows say about it (README §0.6, line 1's explanations).
Written before any full report of this round was read. Line 1 itself is the report's own rule (`report.md`, exit code);
this lists the same rides by a replica of it, and describes each.

    python3 -I regress.py <docs/research/stability/baseline-full.json> <arm's full report dir> [<off's full report dir>]

A regression (the standing rule): a ride that lasted its hold and now falls (or does not stand); its lowest balance
reserve more than 0.10 lower; or a balance fall 0.25 s or more sooner. For each ride: the baseline's and the arm's
outcome; for the arm's ride (its probe rows, when the report ran on the round's probe): when the fall comes against the
steer (before tS 1.0, during [1.0, 2.0), after), the entry mark and the design rail (`sRail`) on the last frame attached,
the body's peak bank toward the steer against the peak lean asked over tS [1.0, 2.0], and the time and the limit of the
lowest reserve. With the off dir, the same for the switch-off ride, beside.
"""
import collections, glob, json, os, sys

LATER, DROP = 0.25, 0.10
base = {r['id']: r for r in json.load(open(sys.argv[1]))['rides']}
arm = sys.argv[2]
off = sys.argv[3] if len(sys.argv) > 3 else None


def rides(d):
    return {json.loads(l)['id']: json.loads(l) for l in open(os.path.join(d, 'rides.jsonl')) if l.strip()}


def rows(d):
    """Per ride id, its f and o rows (Big and Medium by seed file; the test wave by file)."""
    out = collections.defaultdict(lambda: {'f': [], 'o': []})
    for p in sorted(glob.glob(os.path.join(d, '*.jsonl'))):
        name = os.path.basename(p)[:-6]
        if name == 'rides': continue
        group = name.split('_')[0]
        for line in open(p):
            if not (line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"')): continue
            o = json.loads(line)
            if group in ('big', 'med'):
                seed = name.split('_s')[1]
                key = f"{group}:s{seed}:w{o['wave']}:{o['script']}"
            else:
                tw, rest = name.split('_', 1)
                key = f"{tw}:{rest.replace('_', ':')}"
            out[key][o['kind']].append(o)
    return out


def why(b, c):
    w = []
    if b['stood'] and not b['fell'] and not b['cut'] and (not c['stood'] or c['fell']):
        w.append('lasted, now ' + ('no stand' if not c['stood'] else f"falls at {c['fellAt']:.2f} s ({c['cause']})"))
    if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - DROP:
        w.append(f"lowest reserve {b['lowest']:.3f} -> {c['lowest']:.3f}")
    if b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - LATER and c['cause'] == 'balance':
        w.append(f"balance fall {b['fellAt']:.2f} -> {c['fellAt']:.2f} s")
    return w


def describe(rr, r):
    if not rr or not rr['f']:
        return '-'
    o = rr['o']
    f = [x for x in rr['f'] if x.get('res') is not None]
    phase = 'lasts'
    if r['fell'] and r['fellAt'] is not None:
        t = r['fellAt']
        phase = 'before the steer' if t < 1.0 else 'during the steer' if t < 2.0 else f'{t - 2.0:.2f} s after the steer'
    lo = min(f, key=lambda x: x['res']) if f else None
    low = f"{lo['res']:.3f} at {lo['tS']:.2f} s ({lo.get('lim')})" if lo else '-'
    if not o:
        return f'{phase}; lowest {low}'
    last = o[-1]
    steer = [x for x in o if 1.0 <= x['tS'] < 2.0]
    lean = [x for x in steer if x.get('ask')]
    sg = (1 if lean[len(lean) // 2]['ask'] > 0 else -1) if lean else 1
    pk = f"{max(x['bank'] * sg for x in steer):.0f}° / {max(x['ask'] * sg for x in steer):.0f}°" if lean else '-'
    return f"{phase}; mark {'on' if last.get('eOn') else 'off'}, rail {last.get('sRail', float('nan')):.1f}° at {last['tS']:.2f} s; bank / ask {pk}; lowest {low}"


R = rides(arm)
RO = rides(off) if off else {}
A = rows(arm)
O = rows(off) if off else {}
reg = [(i, why(base[i], R[i])) for i in base if i in R]
reg = [(i, w) for i, w in reg if w]
print(f'{len(reg)} regressed rides of {sum(1 for i in base if i in R)} the baseline carries')
print()
print('| ride | why (the standing rule) | the arm: the fall, the mark and the design rail at the end, peak bank / ask in the steer, the lowest reserve | off, beside |')
print('| --- | --- | --- | --- |')
for i, w in reg:
    print(f"| `{i}` | {'; '.join(w)} | {describe(A.get(i), R[i])} | {describe(O.get(i), RO[i]) if i in RO else '-'} |")
by = collections.Counter((i.split(':')[0], i.split(':', 3)[3] if i.startswith(('big', 'med')) else i.split(':', 1)[1]) for i, _ in reg)
print()
print('by group and drive: ' + ', '.join(f'{g} {s} {n}' for (g, s), n in sorted(by.items())))
imp = [i for i in base if i in R and not why(base[i], R[i]) and why(R[i], base[i])]
print(f'improvements (the rule the other way round): {len(imp)}')
