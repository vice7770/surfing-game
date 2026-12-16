"""cutback.py <group> <seas> <label=root/arm>...: the cutback (the bench's `surf<t0>-<deg>-<near>[LR]c<at>[n<m>]-<back>-<ret>`), matched starts:
where the board points, how fast and where on the wave when it starts; to <back> deg on the other side; the stick thrown over; round again to <ret> deg, the nose and (`the way too`) the way over the ground to within 10 deg of it. `v` through the water."""
import json, math, re, statistics as st, sys
g, seas, arms = sys.argv[1], sys.argv[2].split(','), [a.split('=', 1) for a in sys.argv[3:]]
med = lambda L, n=1: round(st.median(L), n) if L else None
def load(p):
    R, E = {}, {}
    for s in seas:
        for l in open(f'{p}/{g}/big_s{s}.jsonl'):
            d = json.loads(l) if '"ride"' in l[:20] or 'fellAfterStand' in l else None
            if d is None or 'c' not in d['script'].split('-', 2)[-1]: continue
            k = (s, d['wave'], d['script'])
            if d['kind'] == 'ride':
                if len(d['v']) >= 37 and d['v'][36] >= 4.5: R[k] = d
            else: E[k] = d.get('fellAfterStand')
    return R, E
D = {n: load(p) for n, p in arms}
keys = sorted(set.intersection(*[set(D[n][0]) for n in D]))
for tag in sorted({re.search(r'c.*$', k[2].split('-', 2)[-1]).group(0) for k in keys}):
    ks = [k for k in keys if k[2].endswith(tag)]; back, ret = (int(x.split('s')[0]) for x in tag.split('-')[1:])
    print(f'== {tag}: {len(ks)} starts')
    for n in D:
        R, E = D[n]; a = {x: [] for x in ('h0', 'v0', 'sl', 'ah', 'one', 'tb', 'vb', 'on', 'vw', 'vm', 'tr', 'way', 'left')}; started = 0
        for k in ks:
            d = R[k]; c = [int(x) % 10 if x >= 0 else -1 for x in d['cm']]; i0 = next((i for i, x in enumerate(c) if x >= 4), None)
            if i0 is None: continue
            started += 1; sg = 1 if st.mean(d['h'][max(0, i0 - 30):i0 + 1]) >= 0 else -1; h = [sg * x for x in d['h']]
            a['h0'].append(h[i0]); a['v0'].append(d['v'][i0]); a['sl'].append(d['sl'][i0]); a['ah'].append(d['ah'][i0]); a['left'].append((len(h) - i0) / 60)
            if len(h) > i0 + 60: a['one'].append(h[i0] - h[i0 + 60])
            b = next((i for i in range(i0, len(h)) if h[i] <= 2 - back), None)
            if b is None: continue
            a['tb'].append((b - i0) / 60); a['vb'].append(d['v'][b]); r = next((i for i in range(b, len(h)) if h[i] >= ret - 2), None); t = next((i for i, x in enumerate(c) if x == 5), None)
            if r:
                a['tr'].append((r - i0) / 60)
                go = [sg * math.degrees(math.atan2(d['px'][i] - d['px'][i - 6], d['pz'][i] - d['pz'][i - 6])) for i in range(r, len(h))]
                if any(x >= ret - 10 for x in go): a['way'].append(1)
            if t: a['vw' if r else 'vm'].append(d['v'][t]); a['on'].append(h[t] - min(h[t:r or len(h)]))
        up = sum(E.get(k) is None or E[k] >= 8 for k in ks); rng = lambda L: f'{min(L):.1f} to {max(L):.1f}' if L else '-'
        print(f"{n:9s} starts it {started} pointing {med(a['h0'], 0)} at {med(a['v0'])} m/s, slope {med(a['sl'], 0)}, {med(a['ah'])} m ahead of the crest | {med(a['one'], 0)} deg in the first second | to {back} the other way {len(a['tb'])} after {med(a['tb'])} s at {med(a['vb'])} m/s"
              f" | round again {len(a['tr'])} (the way too {len(a['way'])}) after {med(a['tr'])} s | the stick thrown over at: came round {rng(a['vw'])}, did not {rng(a['vm'])} m/s; the nose goes on {med(a['on'], 0)} deg | up {med(a['left'])} s from the start of it | up after 8 s {up}")
