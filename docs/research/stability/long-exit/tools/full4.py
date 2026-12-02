"""3.8i (3.8g's `full4.py`, unchanged but this line; braced is now normal, so read the second reading first): rule 9's lines 3 and 4 on a full report, read twice (REGISTRATION §5): against today (the baseline) and against
braced (3.8a's switch-on full report), the second counting only the losses beyond braced's own.

usage: full4.py <arm full dir> <braced full dir> <baseline-full.json>

- Line 4 against today: per group (tw-catch, tw-ride, med, big; Big by stance beside it), the arm's balance falls <= today's.
- Line 4 against braced: per group, the arm's balance falls less those on braced's own losses (rides that last today and
  that braced loses to a balance fall), against today's.
- Line 3 against today: the rides lasting today that the arm loses (any cause).
- Line 3 against braced: of those, the ones braced keeps.
"""
import json
import sys

arm, braced, base_path = sys.argv[1:4]
base = {r['id']: r for r in json.load(open(base_path))['rides']}
rides = lambda d: {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
A, B = rides(arm), rides(braced)
bal = lambda r: bool(r and r['stood'] and r['fell'] and r['cause'] == 'balance')
lasts = lambda r: bool(r and r['stood'] and not r['fell'] and not r['cut'])
fell = lambda r: bool(r and r['stood'] and r['fell'])
own_b = {k for k, r in base.items() if lasts(r) and bal(B.get(k))}
print(f'# {arm}')
print(f"braced's own balance losses (last today, balance fall with braced): {len(own_b)}: {', '.join(sorted(own_b))}\n")
print('line 4: balance falls by group: today | braced | arm | arm less braced\'s own | against today / against braced')
ok_t = ok_b = True
groups = [('tw-catch', lambda r: r['group'] == 'tw-catch'), ('tw-ride', lambda r: r['group'] == 'tw-ride'),
          ('med', lambda r: r['group'] == 'med'), ('big', lambda r: r['group'] == 'big')]
for g, f in groups:
    t = sum(bal(r) for r in base.values() if f(r))
    b = sum(bal(r) for r in B.values() if f(r))
    a = sum(bal(r) for k, r in A.items() if f(r))
    ab = sum(bal(r) for k, r in A.items() if f(r) and k not in own_b)
    tb = sum(bal(r) for k, r in base.items() if f(r) and k not in own_b)
    ok_t &= a <= t
    ok_b &= ab <= tb
    print(f'  {g:9s} {t:3d} | {b:3d} | {a:3d} | {ab:3d} (today on the same rides {tb:3d}) | {"ok" if a <= t else "MISS"} / {"ok" if ab <= tb else "MISS"}')
for stc in ('none', 'compress', 'crouch', 'snap', 'hisway'):
    f = lambda r: r['group'] == 'big' and r['script'].split(':')[0] == stc
    print(f'    big {stc:9s} {sum(bal(r) for r in base.values() if f(r)):3d} | {sum(bal(r) for r in B.values() if f(r)):3d} | {sum(bal(r) for r in A.values() if f(r)):3d}')
hw = lambda D: sum(bal(r) for r in D.values() if r['group'] == 'med' and 'hisway' in r['script'])
print(f'    med his way: {hw(base)} | {hw(B)} | {hw(A)}')
print(f'line 4: against today {"met" if ok_t else "missed"}; against braced {"met" if ok_b else "missed"}\n')
lost = sorted(k for k, r in base.items() if lasts(r) and fell(A.get(k)))
lost_b = [k for k in lost if not fell(B.get(k))]
fmt = lambda k: f"{k} ({A[k]['cause']} at {A[k]['fellAt']:.2f} s)"
print(f'line 3 against today: rides lasting today {sum(lasts(r) for r in base.values())}; the arm loses {len(lost)}: ' + '; '.join(map(fmt, lost)))
print(f'line 3 against braced (braced keeps them): {len(lost_b)}: ' + '; '.join(map(fmt, lost_b)))
kept = sorted(k for k, r in base.items() if lasts(r) and fell(B.get(k)) and not fell(A.get(k)))
print(f"braced's losses the arm keeps: {len(kept)}: {', '.join(kept)}")
