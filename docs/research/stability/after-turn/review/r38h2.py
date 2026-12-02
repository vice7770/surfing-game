"""Coordinator's checks of 3.8h, part 2: (a) K with the fall allowed inside the window; (b) the turn rate at the entry from
the heading (hdg, o) and from the course (crs, f: the direction of travel), and the lean each holds, atan(v r / g);
(c) the entry table with the builder's reading (the fate while still below 4 m/s; other causes out of the denominator);
(d) the picture's roll error 0.25 s ahead (b row kR[3] against the o row's roll 15 ticks later; kP against now), bands
below 4 m/s after the release and 6-9 m/s, on bl's turns."""
import json, collections, statistics as st, math
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38h/runs'
wrap = lambda d: (d + 180) % 360 - 180
med = lambda xs: st.median(xs) if xs else float('nan')
def load(run, kinds=('o', 'f')):
    L = {r['id']: r for r in map(json.loads, open(f'{R}/{run}/rides.jsonl'))}
    K = {k: collections.defaultdict(list) for k in kinds}
    for s in (1, 2, 3):
        for l in open(f'{R}/{run}/big_s{s}.jsonl'):
            for kd in kinds:
                if l.startswith('{"kind":"%s"' % kd):
                    x = json.loads(l)
                    if 'rid' not in x: K[kd][f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
    for kd in kinds:
        for k in K[kd]: K[kd][k].sort(key=lambda x: x['tS'])
    return L, K
up = lambda r, t: r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
turn = lambda k: k.split(':')[3] in ('none', 'compress', 'crouch') and k.split(':')[4] in ('left', 'right')
deep = lambda k: k.split(':')[3] in ('compress', 'crouch')
L, K = load('bl', ('o', 'f', 'b')); O, F, B = K['o'], K['f'], K['b']; rel = 3.0
# (a)
Ka = []
for k, rs in O.items():
    r = L.get(k)
    if not r or not turn(k) or not up(r, rel): continue
    end = min(rel + 1.5, r['fellAt'] if r['fell'] else 99)
    win = [x for x in rs if rel - 1e-9 <= x['tS'] <= end + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt'])]
    if win and all(x['vS'] >= 6 for x in win): Ka.append(k)
print(f'(a) K with falls allowed: {len(Ka)} (deep {sum(map(deep, Ka))}, tall {sum(not deep(k) for k in Ka)}); of them balance falls by REL+1.5: {sum(1 for k in Ka if L[k]["fell"] and L[k]["cause"] == "balance" and L[k]["fellAt"] <= rel + 1.5)}, later: {sum(1 for k in Ka if L[k]["fell"] and L[k]["cause"] == "balance" and L[k]["fellAt"] > rel + 1.5)}')
# (b)
def entry(rs, r):
    for x in rs:
        if x['tS'] > rel + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4: return x
yh, yc, lh, lc, bk = [], [], [], [], []
for k, rs in O.items():
    r = L.get(k)
    if not r or not turn(k) or not up(r, rel): continue
    e = entry(rs, r)
    if not (e and r['fell'] and r['cause'] == 'balance' and r['fellAt'] > e['tS']): continue
    last = [x for x in rs if x['tS'] < r['fellAt']][-1]; fs = 1 if last['bank'] > 0 else -1
    i = rs.index(e); a, b = rs[max(0, i - 3)], rs[min(len(rs) - 1, i + 3)]
    rh = wrap(b['hdg'] - a['hdg']) / (b['tS'] - a['tS'])
    fr = F[k]; fa = min(fr, key=lambda x: abs(x['tS'] - a['tS'])); fb = min(fr, key=lambda x: abs(x['tS'] - b['tS']))
    rc = wrap(fb['crs'] - fa['crs']) / (fb['tS'] - fa['tS']) if fb['tS'] != fa['tS'] else float('nan')
    yh.append(rh); yc.append(rc); bk.append((fs, e['bank'], e['vS'], k))
print('(b) at the entry, per S ride: heading rate, course rate (deg/s, world sign), bank (deg), vS:')
for (fs, bank, v, k), a1, c1 in zip(bk, yh, yc):
    hold_h = math.degrees(math.atan(v * math.radians(abs(a1)) / 9.81)); hold_c = math.degrees(math.atan(v * math.radians(abs(c1)) / 9.81))
    print(f'    {k:28s} hdg rate {a1:+7.1f}  crs rate {c1:+7.1f}  bank {bank:+6.1f}  vS {v:4.2f}  lean held: by heading {hold_h:4.1f}, by course {hold_c:4.1f}')
