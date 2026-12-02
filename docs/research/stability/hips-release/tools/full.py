"""3.8k: a full report's rides against a baseline (rule 9's lines 3 and 4, the groups by stance, and every line of the
report's own regression rule, `scripts/stability-report.ts` `compare`), and, with a third argument, the rides of another
run (for example 3.8i's E-twist-drop or 3.8j's dry) compared ride for ride.

usage: python3 -I full.py <run rides.jsonl> <baseline json> [<other run rides.jsonl>]
"""
import json
import sys

rides = [json.loads(l) for l in open(sys.argv[1])]
base = json.load(open(sys.argv[2]))
now = {r['id']: r for r in rides}
fail, better, notes = [], [], []
for b in base['rides']:
    c = now.get(b['id'])
    lasted = b['stood'] and not b['fell'] and not b['cut']
    if lasted and (not c or not c['stood'] or c['fell']):
        fail.append(f"{b['id']}: lasted 5 s in the baseline, now {'no stand' if not c or not c['stood'] else 'falls at +%.2f s (%s)' % (c['fellAt'], c['cause'])}")
    if not c:
        continue
    if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - 0.1:
        fail.append(f"{b['id']}: lowest reserve {c['lowest']:.3f}, baseline {b['lowest']:.3f}")
    if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] > b['lowest'] + 0.1:
        better.append(f"{b['id']}: lowest reserve {c['lowest']:.3f}, baseline {b['lowest']:.3f}")
    if b['fell'] and c['stood'] and not c['fell'] and not c['cut']:
        better.append(f"{b['id']}: fell at +{b['fellAt']:.2f} s in the baseline, now lasts 5 s")
    elif b['fell'] and c['fell'] and c['fellAt'] > b['fellAt'] + 0.25:
        better.append(f"{b['id']}: falls later, +{c['fellAt']:.2f} s against +{b['fellAt']:.2f} s")
    elif b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - 0.25:
        (fail if c['cause'] == 'balance' else notes).append(f"{b['id']}: falls sooner, +{c['fellAt']:.2f} s against +{b['fellAt']:.2f} s ({c['cause']})")
    if b['fell'] and b['stood'] and not c['stood']:
        notes.append(f"{b['id']}: stood in the baseline, now no stand")
    if b['fell'] and c['fell'] and b['cause'] != c['cause']:
        notes.append(f"{b['id']}: cause {b['cause']} -> {c['cause']}")
print(f'{len(rides)} rides against {sys.argv[2]} ({len(base["rides"])} rides, build {base.get("extra")})')
for g in ('tw-catch', 'tw-ride', 'med', 'big'):
    cnt = lambda rs, k: sum(1 for r in rs if r['group'] == g and r['fell'] and r['cause'] == k)
    lasted = lambda rs: sum(1 for r in rs if r['group'] == g and r['stood'] and not r['fell'] and not r['cut'])
    print(f'  {g}: balance {cnt(rides, "balance")} / {cnt(base["rides"], "balance")}; wave {cnt(rides, "wave")} / {cnt(base["rides"], "wave")}; '
          f'whitewater {cnt(rides, "whitewater")} / {cnt(base["rides"], "whitewater")}; lasted {lasted(rides)} / {lasted(base["rides"])}')
for s in ('none', 'compress', 'crouch', 'snap'):
    cnt = lambda rs: sum(1 for r in rs if r['group'] == 'big' and r['script'] in (f'{s}:left', f'{s}:right') and r['fell'] and r['cause'] == 'balance')
    print(f'    big {s} steer: balance {cnt(rides)} / {cnt(base["rides"])}')
lost = [x for x in fail if 'lasted 5 s' in x]
print(f'line 3 (baseline lasting rides lost): {len(lost)}' + ''.join(f'\n  {x}' for x in lost))
print(f'regressions: {len(fail)}' + ''.join(f'\n  {x}' for x in fail))
print(f'improvements: {len(better)}' + ''.join(f'\n  {x}' for x in better))
print(f'other changes: {len(notes)}' + ''.join(f'\n  {x}' for x in notes))
if len(sys.argv) > 3:
    other = {json.loads(l)['id']: json.loads(l) for l in open(sys.argv[3])}
    keys = ('stood', 'fell', 'fellAt', 'cause', 'lowest')
    same = [k for k in now if k in other and all(now[k].get(x) == other[k].get(x) for x in keys)]
    diff = [k for k in now if k not in same]
    print(f'\nagainst {sys.argv[3]}: {len(same)} of {len(now)} rides the same in stood, fell, fellAt, cause and lowest'
          + ''.join(f"\n  {k}: {'%s %s' % (now[k]['cause'], now[k]['fellAt']) if now[k]['fell'] else 'lasts'} / other "
                    f"{'%s %s' % (other[k]['cause'], other[k]['fellAt']) if k in other and other[k]['fell'] else 'lasts' if k in other else 'absent'}" for k in sorted(diff)))
