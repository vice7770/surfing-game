"""Coordinator's own reader of 3.8c's chain (README 1.1-1.3), written from the rows, not from the builder's tools.
Per ride (Big seeds 1-3, the 36 full-stick turns per stance), signed toward the steer (g = +1 'left', -1 'right', as the
builder's convention, checked against the ask's sign): the window medians of the aim's bank rBank, the ankle's rest
aRest (deg), the body on its deck bank-roll, the lean in the felt vertical e = atan(cPA/cH), cPA (m), cH (m), the feet's
load lL (N), the rider's roll moment M = -g*qRid (N m, + puts the inside rail down), the body's bank, the rail, the
board's yaw rate (f rows' yaw, deg/s) and the heading since tS 1.0. Rides up through the window's end by the run's labels.
Then: per stance medians; deep minus tall paired on seed, wave, side; the rail binned by M at 8.5-10.5 m/s; M against
lL*cPA (slope, r)."""
import json, sys, collections, statistics as st, math
run_dir, lab = sys.argv[1], sys.argv[2]
D = 180 / math.pi
wrap = lambda d: (d + 180) % 360 - 180
L = {r['id']: r for r in map(json.loads, open(lab))}
up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not (r['cut'] and r.get('cutAt') is not None and r['cutAt'] <= t)
WINS = [(1.25, 1.5), (1.5, 1.75), (1.75, 2.0), (2.0, 2.25), (2.25, 2.5)]
R = {}  # (seed, wave, stance, side) -> list of merged frames
asks = []
for s in (1, 2, 3):
    O, W, Fr = {}, {}, {}
    for l in open(f'{run_dir}/big_s{s}.jsonl'):
        if not l.startswith('{"kind":"'): continue
        k = l[9:10]
        if k not in 'owf': continue
        x = json.loads(l)
        if x['kind'] not in ('o', 'w', 'f') or 'rid' in x: continue
        p = x['script'].split(':')
        if len(p) != 2 or p[0] not in ('none', 'compress', 'crouch') or p[1] not in ('left', 'right'): continue
        key = (x['wave'], x['script'], round(x['tS'], 4))
        (O if x['kind'] == 'o' else W if x['kind'] == 'w' else Fr)[key] = x
    for key, o in O.items():
        if key in W and key in Fr:
            w, f = W[key], Fr[key]
            m = dict(o); m.update({'cPA': w['cPA'], 'cH': w['cH'], 'lL': w['lL'], 'qRid': w['qRid'], 'yawR': f['yaw'], 'vW': f['vW'], 'ph': f['ph'], 'at': f['at']})
            st_, sd = key[1].split(':')
            R.setdefault((s, key[0], st_, sd), []).append(m)
for k in R: R[k].sort(key=lambda m: m['tS'])
# sign check: the ask's sign against the script's side
bad = 0
for (s, w, st_, sd), fr in R.items():
    a = [m['ask'] for m in fr if 1.0 <= m['tS'] < 2.0 and m['ask'] != 0]
    g = 1 if sd == 'left' else -1
    if a and (1 if st.mean(a) > 0 else -1) != g: bad += 1
print('rides', len(R), '| ask sign disagrees with the side on', bad)
def val(m, g, h0):
    return {'rBank': g * m['rBank'], 'aRest': g * m['aRest'] * D, 'onDeck': g * (m['bank'] - m['roll']),
            'e': math.atan2(g * m['cPA'], m['cH']) * D, 'cPA': g * m['cPA'], 'cH': m['cH'], 'lL': m['lL'],
            'M': -g * m['qRid'], 'bank': g * m['bank'], 'rail': g * m['rail'], 'yawR': g * m['yawR'],
            'hdg': g * wrap(m['hdg'] - h0) if h0 is not None else None}
NAMES = ['rBank', 'aRest', 'onDeck', 'e', 'cPA', 'cH', 'lL', 'M', 'bank', 'rail', 'yawR', 'hdg']
PER = {}
for (s, w, st_, sd), fr in R.items():
    rid = f'big:s{s}:w{w}:{st_}:{sd}'
    if rid not in L: continue
    g = 1 if sd == 'left' else -1
    h0 = next((m['hdg'] for m in fr if abs(m['tS'] - 1.0) < 0.009), None)
    for wi, (a, b) in enumerate(WINS):
        if not up(L[rid], b): continue
        win = [val(m, g, h0) for m in fr if a <= m['tS'] < b]
        if not win: continue
        PER[(s, w, st_, sd, wi)] = {n: st.median(v[n] for v in win if v[n] is not None) for n in NAMES}
print('\n# 1.1 per stance medians (both sides), windows', WINS)
for n in NAMES:
    cells = []
    for wi in range(len(WINS)):
        c = []
        for stance in ('none', 'compress', 'crouch'):
            v = [d[n] for k, d in PER.items() if k[2] == stance and k[4] == wi]
            c.append(f'{st.median(v):.3f}' if n in ('cPA', 'cH') else f'{st.median(v):.1f}' if v else '-')
        cells.append(' / '.join(c))
    print(f'{n:7s}', ' | '.join(cells))
print('\n# 1.2 deep minus tall, paired (Compress / tuck), pairs')
for n in NAMES:
    cells = []
    for wi in range(len(WINS)):
        c = []; npair = []
        for stance in ('compress', 'crouch'):
            d = [PER[k][n] - PER[(k[0], k[1], 'none', k[3], wi)][n] for k in PER if k[2] == stance and k[4] == wi and (k[0], k[1], 'none', k[3], wi) in PER]
            c.append((f'{st.median(d):+.3f}' if n in ('cPA', 'cH') else f'{st.median(d):+.1f}') if d else '-'); npair.append(len(d))
        cells.append(' / '.join(c) + f' ({npair[0]}/{npair[1]})')
    print(f'{n:7s}', ' | '.join(cells))
print('\n# 1.3 rail (median) binned by M, attached standing frames tS 1.0-2.5 at 8.5-10.5 m/s (frames)')
BINS = [(20, 40), (40, 60), (60, 80), (80, 100)]
fit = collections.defaultdict(list)
for stance in ('none', 'compress', 'crouch'):
    row = []
    pts = []
    for (s, w, st_, sd), fr in R.items():
        if st_ != stance: continue
        g = 1 if sd == 'left' else -1
        for m in fr:
            if 1.0 <= m['tS'] <= 2.5 and m['at'] == 1 and m['ph'] == 'standing' and 8.5 <= m['vW'] <= 10.5:
                pts.append((-g * m['qRid'], g * m['rail'], m['lL'] * g * m['cPA']))
    for a, b in BINS:
        v = [r for M, r, _ in pts if a <= M < b]
        row.append(f'{st.median(v):.1f} ({len(v)})' if v else '-')
    xs = [x for _, _, x in pts]; ys = [M for M, _, _ in pts]
    mx, my = st.mean(xs), st.mean(ys)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys)); sxx = sum((x - mx) ** 2 for x in xs); syy = sum((y - my) ** 2 for y in ys)
    print(f'{stance:8s}', ' | '.join(row), f'|| M on lL*cPA: slope {sxy/sxx:.2f}, r {sxy/math.sqrt(sxx*syy):.2f}, n {len(xs)}')
