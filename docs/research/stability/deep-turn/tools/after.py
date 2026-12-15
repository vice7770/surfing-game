"""Round B: what the board does after the deck's 30 deg crossing (z) on the leans the held sign flags, the stick let go
before z + 0.3 s beside the stick held. Not registered (it follows `stick.py`). Medians.

usage: DT1=<round scratch> python3 -I after.py <chosen.json> [old|new] [seeds a-b]
"""
import json, os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import load as ld
import episodes as ep

ch = json.load(open(sys.argv[1])); a, b = ch['held']['thr']
src = sys.argv[2] if len(sys.argv) > 2 else 'old'
x, y = (sys.argv[3] if len(sys.argv) > 3 else '1-5').split('-'); seeds = tuple(range(int(x), int(y) + 1))
med = lambda v: round(st.median(v), 1) if v else None
rows = []
for name in ('T2', 'C'):
    R = ld.load(src, name, seeds, kinds=('f', 'o'))
    for key, e in sorted(R.items()):
        o = e['o']; f = e['f']; ks = sorted(o); end = ep.end_step(e)
        for d in ep.deep_leans(e):
            z, sg = d['z'], d['sg']
            if z is None or z - 3 not in o or z + 3 not in o: continue
            rate = sg * (o[z + 3]['bank'] - o[z - 3]['bank']) * 10
            if not (rate >= a and f[z]['vW'] >= b): continue
            ease = next((q for q in ks if q >= z and abs(f[q]['st']) < 0.95), None)
            held = sg * f[z]['st'] >= 0.95 and (ease is None or ease - z >= 18)
            hd = lambda k: sg * ((o[k]['hdg'] - o[z]['hdg'] + 180) % 360 - 180) if k in o else None
            seg = [k for k in ks if z <= k <= z + 60]
            rows.append({'grp': 'held' if held else 'let go', 'out': d['out'], 'h05': hd(z + 30), 'h10': hd(z + 60), 'pkyaw': max(sg * f[k]['yaw'] for k in seg),
                         'pklean': max(sg * o[k]['bank'] for k in ks if z <= k <= z + 90), 'pkdeck': max(sg * o[k]['roll'] for k in ks if z <= k <= z + 90),
                         'v10': f[z + 60]['vW'] if z + 60 in o else None, 'v0': f[z]['vW'], 'end': (end - z) / 60})
print(f'the flagged leans (lean rate at z at {a:.2f} deg/s or more, speed at {b:.2f} m/s or more), {src}, seeds {seeds[0]} to {seeds[-1]}')
for g in ('let go', 'held'):
    for out in ('back', 'fell'):
        v = [r for r in rows if r['grp'] == g and r['out'] == out]
        if not v: continue
        n = lambda k: sum(1 for r in v if r[k] is not None)
        print(f"  stick {g:6s}, {'came back' if out == 'back' else 'fell first'}: {len(v):2d} leans | heading gained by z + 0.5 s {med([r['h05'] for r in v if r['h05'] is not None])} deg (n {n('h05')}), by z + 1.0 s {med([r['h10'] for r in v if r['h10'] is not None])} (n {n('h10')}) | peak yaw rate to z + 1 s {med([r['pkyaw'] for r in v])} deg/s | peak lean {med([r['pklean'] for r in v])}, deck {med([r['pkdeck'] for r in v])} deg | speed at z {med([r['v0'] for r in v])}, at z + 1 s {med([r['v10'] for r in v if r['v10'] is not None])} m/s | the ride ends {med([r['end'] for r in v])} s after z")

# Today's run-aways (R1) and the held sign: the deck's last upward crossing of 30 deg toward the fall's side within 2 s of
# the end. Is it flagged, and is the stick at full there?
cnt = {}; lines = []
for name in ('T2', 'C'):
    R = ld.load(src, name, seeds, kinds=('f', 'o'))
    for key, e in sorted(R.items()):
        c, t = ep.fall_class(e)
        if c != 'balance': continue
        o = e['o']; f = e['f']; ks = sorted(o); last = ks[-1]; sd = 1 if o[last]['bank'] > 0 else -1
        if not (last - 30 in o and sd * o[last - 30]['bank'] >= 35): continue
        hit = None
        for z, sg in ep.crossings(e):
            if sg != sd or z < last - 120 or z - 3 not in o or z + 3 not in o: continue
            rate = sg * (o[z + 3]['bank'] - o[z - 3]['bank']) * 10
            hit = (rate >= a and f[z]['vW'] >= b, sg * f[z]['st'] >= 0.95, rate, f[z]['vW'])
        k = 'no crossing in the last 2 s' if hit is None else ('flagged, the stick at full' if hit[0] and hit[1] else 'flagged, the stick off' if hit[0] else 'not flagged')
        cnt[k] = cnt.get(k, 0) + 1
        if k != 'flagged, the stick at full': lines.append(f"     {name} s{key[1]} {key[2]} w{key[3]}: {k}" + ('' if hit is None else f" (lean rate {hit[2]:.0f} deg/s, speed {hit[3]:.2f} m/s)"))
print(f'\ntoday\'s run-aways (R1), {sum(cnt.values())}, by the held sign at their last crossing: {cnt}')
for l in lines: print(l)
