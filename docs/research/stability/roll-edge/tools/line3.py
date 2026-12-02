"""3.8e: rule 9's line 3 read on every ride of a full report, as the handoff words it ("no ride that lasts today falls"):
the rides that last in the baseline (today) and fall in the arm, any cause; split into braced's own (they fall in 3.8a's
switch-on full report too) and the rest; and the Compress-turn reading (the 36 Big compress:left|right rides) beside it.
Also M's (3.8d's full-M) for comparison when given.

usage: line3.py <arm full dir> <braced full dir> <baseline-full.json> [M full dir]
"""
import json, sys
arm, braced, base_path = sys.argv[1:4]
Mdir = sys.argv[4] if len(sys.argv) > 4 else None
base = {r['id']: r for r in json.load(open(base_path))['rides']}
rides = lambda d: {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
A, B = rides(arm), rides(braced)
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
def lost(D):
    return sorted(k for k, r in base.items() if lasts(r) and k in D and D[k]['stood'] and D[k]['fell'])
la, lb = lost(A), set(lost(B))
own = [k for k in la if k not in lb]
fmt = lambda D, k: f"{k} ({D[k]['cause']} at {D[k]['fellAt']:.2f} s)"
print(f'# line 3 on every ride: {arm}')
print(f'rides lasting today: {sum(1 for r in base.values() if lasts(r))}; lost in the arm: {len(la)} (braced loses {len(lb)})')
print(f"  braced's own ({len([k for k in la if k in lb])}): " + '; '.join(fmt(A, k) for k in la if k in lb))
print(f"  the arm's own ({len(own)}): " + '; '.join(fmt(A, k) for k in own))
print(f"  braced's lost that the arm keeps: {sorted(k for k in lb if k not in la)}")
comp = [k for k in la if k.startswith('big:') and k.split(':')[3] == 'compress' and k.split(':')[4] in ('left', 'right')]
print(f'Compress-turn reading (the 36 Big compress:left|right): lost {len(comp)}: {comp}')
if Mdir:
    Mr = rides(Mdir); lm = lost(Mr)
    print(f"M (3.8d) loses {len(lm)}: own {[k for k in lm if k not in lb]}")
