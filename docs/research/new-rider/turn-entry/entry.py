"""3.9j b1/A0 rows: the first second of the 1 s full-lock turn, toward the steer. Read-only."""
import json, sys, statistics as st, math, collections
files = sys.argv[1:]
rides = collections.defaultdict(dict)   # (seed,wave,script) -> tS -> {kind: row}
for f in files:
    seed = f.split('_s')[-1].split('.')[0]
    for l in open(f):
        d = json.loads(l)
        k = d['kind']
        if k not in ('f', 'o', 'b', 'w'): continue
        sc = d.get('script', '')
        if not (sc.endswith(':left') or sc.endswith(':right')): continue
        rides[(seed, d['wave'], sc)].setdefault(round(d['tS'] * 60), {})[k] = d
def q(xs, p):
    xs = sorted(x for x in xs if x is not None and not math.isnan(x))
    if not xs: return float('nan')
    i = (len(xs) - 1) * p; lo = int(i); hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)
def fmt(xs, nd=1):
    xs = [x for x in xs if x is not None]
    if not xs: return '—'
    return f"{q(xs,.5):.{nd}f} ({q(xs,.1):.{nd}f}…{q(xs,.9):.{nd}f})"
TS = [6, 12, 18, 24, 30, 45, 60]   # ticks after tS 1.0 (60 = tS 1.0)
out = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(list)))
win = collections.defaultdict(lambda: collections.defaultdict(list))
for (seed, wave, sc), fr in rides.items():
    stance, side = sc.split(':'); s = 1 if side == 'left' else -1
    if 60 not in fr or 'o' not in fr[60]: continue
    o0 = fr[60]['o']; h0 = o0['hdg']; c0 = fr[60]['f']['crs']
    g = stance
    # windows: max over frames in (60, 60+n]
    for lab, n in (('0.5', 30), ('1.0', 60)):
        ticks = [t for t in range(61, 61 + n) if t in fr and 'o' in fr[t]]
        if len(ticks) < n - 1: continue   # attached through the window
        O = [fr[t]['o'] for t in ticks]; B = [fr[t].get('b') for t in ticks]; W = [fr[t].get('w') for t in ticks]; F = [fr[t]['f'] for t in ticks]
        dh = [s * ((o['hdg'] - h0 + 180) % 360 - 180) for o in O]
        win[g]['n' + lab].append(1)
        win[g]['wrong-way min H' + lab].append(min(dh))
        win[g]['min yaw toward' + lab].append(min(s * f['yaw'] for f in F))
        win[g]['max |ankle sent|/0.25 ' + lab].append(max(abs(o['uA']) / 0.25 for o in O))
        win[g]['frac aSat ' + lab].append(sum(o['aSat'] for o in O) / len(O))
        win[g]['max |twist sent|/100 ' + lab].append(max(abs(o['uT']) / 100 for o in O))
        win[g]['max ankle torque/(load*0.13) ' + lab].append(max(abs(w['aT']) / max(1, w['lL'] * 0.13) for w in W if w))
        win[g]['max |aRaw|/aRoom ' + lab].append(max(abs(o['aRaw']) / max(1e-6, o['aRoom']) for o in O))
        win[g]['min res ' + lab].append(min(f['res'] for f in F))
        win[g]['max M toward ' + lab].append(max(-s * o['rRider'] for o in O))
        win[g]['twist sent toward, mean ' + lab].append(st.mean(s * o['uT'] for o in O))
        win[g]['ankle sent toward, mean ' + lab].append(st.mean(-s * o['uA'] for o in O))
        if lab == '0.5':
            # yaw ledger over the first 0.25 s (mean, toward the steer, N·m)
            T = [t for t in range(61, 76) if t in fr and 'o' in fr[t]]
            for key in ('yRider', 'yFins', 'yPress', 'yRails', 'yAm', 'yFr', 'yTot'):
                win[g]['yaw ledger 0-0.25s ' + key].append(st.mean(s * fr[t]['o'][key] for t in T))
            T = [t for t in range(76, 91) if t in fr and 'o' in fr[t]]
            for key in ('yRider', 'yFins', 'yPress', 'yRails', 'yAm', 'yFr', 'yTot'):
                win[g]['yaw ledger 0.25-0.5s ' + key].append(st.mean(s * fr[t]['o'][key] for t in T))
    for dt in TS:
        t = 60 + dt
        if t not in fr or 'o' not in fr[t]: continue
        o = fr[t]['o']; f = fr[t]['f']; b = fr[t].get('b') or {}; w = fr[t].get('w') or {}
        R = out[g][dt]
        R['ask'].append(s * o['ask']); R['kLean(sent)'].append(s * b.get('kLean', float('nan')))
        R['bank(body)'].append(s * o['bank']); R['roll(board)'].append(s * o['roll']); R['rail'].append(s * o['rail'])
        R['H'].append(s * ((o['hdg'] - h0 + 180) % 360 - 180)); R['course'].append(s * ((f['crs'] - c0 + 180) % 360 - 180))
        R['yaw'].append(s * f['yaw']); R['M(rider roll moment)'].append(-s * o['rRider'])
        R['|uA|/0.25'].append(abs(o['uA']) / 0.25); R['|uT|/100'].append(abs(o['uT']) / 100)
        R['ankleT/(load*0.13)'].append(abs(w.get('aT', 0)) / max(1, w.get('lL', 1) * 0.13))
        R['res'].append(f['res']); R['vW'].append(f['vW']); R['twA(deg)'].append(s * o['twA'] * 57.2958)
        R['depth'].append(o['dep']); R['load(N)'].append(w.get('lL'))
for g in ('compress', 'none', 'crouch', 'snap'):
    print(f'\n## {g}')
    keys = list(out[g][6].keys())
    print('| quantity (toward the steer) | ' + ' | '.join(f'+{dt/60:.2f} s' for dt in TS) + ' |')
    print('|---|' + '---|' * len(TS))
    for k in keys:
        nd = 2 if ('/' in k or k in ('res',)) else 1
        print(f'| {k} | ' + ' | '.join(fmt(out[g][dt][k], nd) for dt in TS) + ' |')
    print('| n attached | ' + ' | '.join(str(len(out[g][dt]['ask'])) for dt in TS) + ' |')
    print()
    for k, v in win[g].items():
        if k.startswith('n'): print(f'- {k}: {len(v)}'); continue
        print(f'- {k}: {fmt(v, 2)}')
