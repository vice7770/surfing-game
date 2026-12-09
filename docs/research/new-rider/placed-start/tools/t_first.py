"""Read-only: 3.9j's caught b1 (A0) on T, seeds 1-3: the stand's state and the turn's first second (the numbers a
placed start must reproduce). usage: python3 -I t_first.py <variant dir> [seeds]"""
import json, sys, math, statistics as st, collections
d = sys.argv[1]; SEEDS = [int(s) for s in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3').split(',')]
W = lambda a: (a + 180) % 360 - 180
F = collections.defaultdict(dict); O = collections.defaultdict(dict); B = collections.defaultdict(dict); S = {}
for s in SEEDS:
    for l in open(f'{d}/big_s{s}.jsonl'):
        k = l[8:11]
        if k not in ('"f"', '"o"', '"b"', '"su'): continue
        r = json.loads(l)
        if r['kind'] == 'summary':
            if r['script'] != 'twin' and r['stand'] is not None: S[(s, r['wave'], r['script'])] = r
            continue
        key = (s, r['wave'], r['script']); i = round(r['tS'] * 60)
        {'f': F, 'o': O, 'b': B}[r['kind']][key][i] = r
def med(x): return f'{st.median(x):+.3f} [{min(x):+.2f},{max(x):+.2f}] n{len(x)}' if x else '-'
# the stand (one per wave: scripts share it)
waves = sorted({(k[0], k[1]) for k in S})
print(f'# {d}: {len(waves)} waves stood (seeds {SEEDS})')
st0 = collections.defaultdict(list)
for (s, w) in waves:
    k = (s, w, 'none:straight')
    b = B[k].get(0); f = F[k].get(0); o = O[k].get(0)
    if not b: continue
    st0['vW'].append(f['vW']); st0['ff'].append(b['ff']); st0['aoc'].append(b['aoc']); st0['pitch deg'].append(math.degrees(math.asin(b['bf'][1])))
    st0['roll deg'].append(o['roll']); st0['res'].append(f['res'])
    # K - T upward flow at the board, the surface term u.grad(eta) (vertical ~ 1 at the board's sample), flow/horizontal ~ u
    st0['dw est (m/s)'].append(b['w'][0] * b['sl'][0] + b['w'][2] * b['sl'][1])
    st0['w_T (m/s)'].append(b['w'][1])
    vb = b['vb']; sp = math.hypot(vb[0] - b['w'][0], vb[2] - b['w'][2])
    st0['attack change deg'].append(math.degrees(math.atan2(-(b['w'][0] * b['sl'][0] + b['w'][2] * b['sl'][1]), max(sp, 0.1))))
print('## at the stand (tS 0), per wave (none:straight row)')
for q, v in st0.items(): print(f'  {q}: {med(v)}')
# the bench's state at the stick (tS 1.0) and the turn's first second, Compress turns
print('## Compress turns: the state at the stick (tS 1.0) and the first second')
acc = collections.defaultdict(list); tm = []; never = 0; nturn = 0
for k in S:
    if k[2] not in ('compress:left', 'compress:right'): continue
    sd = 1 if k[2].endswith('left') else -1
    f, o, b = F[k], O[k], B[k]
    if 60 not in o: continue
    nturn += 1
    acc['vW@1.0'].append(f[60]['vW']); acc['ff@1.0'].append(b[60]['ff']); acc['aoc@1.0'].append(b[60]['aoc']); acc['res@1.0'].append(f[60]['res'])
    def ok(t): return all(f.get(i) and f[i]['ph'] == 'standing' for i in range(60, t + 1)) and t in o
    h0 = o[60]['hdg']
    for lab, t in (('H+0.3', 78), ('H+0.5', 90), ('H+1.0', 120)):
        if ok(t): acc[lab].append(sd * W(o[t]['hdg'] - h0))
    for lab, t in (('M+0.1', 66), ('M+0.2', 72), ('M+0.3', 78), ('M+0.5', 90), ('M+0.75', 105), ('M+1.0', 120)):
        if ok(t): acc[lab].append(-sd * o[t]['rRider'])
    for lab, t in (('vW@2.0', 120), ('ff@2.0', 120)):
        if ok(t): acc[lab].append(f[t]['vW'] if lab.startswith('vW') else b[t]['ff'])
    hit = None
    for i in range(60, 121):
        if not (f.get(i) and f[i]['ph'] == 'standing' and i in o): break
        if -sd * o[i]['rRider'] >= 60: hit = (i - 60) / 60; break
    if hit is None: never += 1
    else: tm.append(hit)
    acc['fell<2.0 (balance or any)'].append(1 if S[k]['fellAfterStand'] is not None and S[k]['fellAfterStand'] < 2.0 else 0)
print(f'  Compress turns: {nturn}')
for q, v in acc.items(): print(f'  {q}: {med(v)}' if not q.startswith('fell') else f'  {q}: {sum(v)} of {len(v)}')
print(f'  M first >= 60 N.m (s from the stick): {med(tm)}; never {never}')
