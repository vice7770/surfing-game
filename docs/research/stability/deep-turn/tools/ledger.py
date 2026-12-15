"""Round B, the roll ledger (REGISTRATION.md §3): the deep leans of T2 and C aligned on the deck's 30 deg crossing (z),
the falls beside the come-backs; and the checks M1, M3, M4, M5.

usage: DT1=<round scratch> python3 -I ledger.py <lever.json> [--lq] [--set C|T2|both] [--seeds a-b] [--src old|new]
  default: 3.9z phase 2's rows (old), seeds 1 to 5, the climbs alone and then T2 and C together.
  --lq: read this round's `L` (climbs) and `PT` (T2) rows instead (the plain drives), which carry the `lq` row, and add the command's parts.
Every angle, rate and moment is toward the turn (sg x the row's value); medians over the leans, n at every offset.
"""
import json, math, os, statistics as st, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import load as ld
import episodes as ep

G = 9.81; BW = 73 * G; K = 800.0
OFFS = (-18, -12, -6, 0, 6, 12, 18, 24, 36)
WATER = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qFin', 'qRail', 'qSuc', 'qFro')
lever = json.load(open(sys.argv[1]))
use_lq = '--lq' in sys.argv
seeds = (1, 2, 3, 4, 5)
if '--seeds' in sys.argv:
    a, b = sys.argv[sys.argv.index('--seeds') + 1].split('-'); seeds = tuple(range(int(a), int(b) + 1))
src = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else 'old'
med = lambda v: st.median(v) if v else float('nan')


def ceiling_for(v):
    for name, lo, hi in lever['bands']:
        if lo <= v < hi: return lever['lever'][name]['ceiling']
    return float('nan')


def step(e, k, sg, ell):
    o = e['o']; r = o.get(k); f = e['f'].get(k); w = e['w'].get(k); p = e['p'].get(k); b = e['b'].get(k)
    if not (r and f and w and p) or k - 3 not in o or k + 3 not in o: return None
    lean = sg * r['bank']; deck = sg * r['roll']; rest = sg * r['aRest']
    x = {'stick': sg * f['st'], 'ask': sg * r['ask'], 'lean': lean, 'deck': deck, 'rail': sg * r['rail'], 'schedule rail': r['sRail'],
         'lean rate': sg * (o[k + 3]['bank'] - o[k - 3]['bank']) * 10, 'deck rate': sg * (o[k + 3]['roll'] - o[k - 3]['roll']) * 10,
         'yaw rate': sg * f['yaw'], 'speed': f['vW']}
    for m in WATER + ('qGy',): x[m] = -sg * w[m]
    x['water'] = sum(x[m] for m in WATER); x['push'] = -sg * w['qRid']; x['board'] = -sg * w['qTot']
    x['gap'] = x['push'] + x['water'] + x['qGy'] - x['board']
    N = p['N']; LB = p['L'] + p['B']
    x['feet at their edge'] = f.get('m1', 0)
    x['load bw'] = N / BW; x['push lever'] = x['push'] / N if N > 50 else float('nan'); x['copX'] = sg * w['copX']
    x['hull lever'] = -x['water'] / LB if LB > 50 else float('nan')
    aT = sg * w['aT']; spring = K * math.radians(lean - deck) - K * rest
    x['ankle torque'] = aT; x['spring'] = spring; x['damper'] = aT - spring
    x['rest'] = rest; x['rest asked'] = sg * r['aRaw']; x['room'] = r['aRoom']; x['bite'] = r['aBite']; x['at range'] = r['aSat']
    L = w['lLen']; x['leg'] = L
    star = math.asin(min(1.0, ell / L)) - N * ell / K
    x['rest*'] = star; x['rest less rest*'] = rest - star
    x['lean less deck'] = lean - deck; x['m3 residual'] = (lean - deck) - math.degrees(rest + aT / K)
    x['felt tilt on deck'] = sg * math.degrees(w['cTA']); x['weight line'] = sg * w['cPA']; x['capture point'] = sg * w['cA']; x['margin'] = w['cM']
    x['weight line less CoP'] = x['weight line'] - x['copX']
    x['picture roll less board'] = sg * (r['pRoll'] - r['roll']); x['picture bank less body'] = sg * (r['pBank'] - r['bank']); x['picture yaw less board'] = sg * r['pYaw'] - sg * f['yaw']
    if b and b.get('kAt') and k + 15 in o:
        x['ahead roll less board 0.25 s on'] = sg * (b['kR'][3] - o[k + 15]['roll']); x['ahead bank less body 0.25 s on'] = sg * (b['kB'][3] - o[k + 15]['bank'])
    # the yaw side (the yaw ledger, about the world's up; + turns the board into the turn), and the path's own turn rate
    for m, nm in (('yRid', 'yaw: rider'), ('yFin', 'yaw: fins'), ('yP', 'yaw: pressure'), ('yRail', 'yaw: rails'), ('yAm', 'yaw: added mass'), ('yRad', 'yaw: radiation'), ('yFr', 'yaw: friction'), ('yTot', 'yaw: board')):
        x[nm] = sg * w[m]
    x['yaw: twist joint'] = sg * w['jTw'] * 60
    x['twist torque sent'] = sg * r['uT'] * -1
    x['twist angle'] = sg * math.degrees(r['twA'])
    f0, f1 = e['f'].get(k - 3), e['f'].get(k + 3)
    if f0 and f1:
        x['course rate'] = sg * ((f1['crs'] - f0['crs'] + 180) % 360 - 180) * 10
        x['path lean'] = math.degrees(math.atan(f['vG'] * math.radians(x['course rate']) / G))
        x['lean less path lean'] = lean - x['path lean']
    q = e.get('lq', {}).get(k)
    if q:
        # the model's signs are the rider's reversed: the rest asked toward the turn = -sg x raw
        n = q['n']; fb = [-q['k0'][j] * (q['xh'][j] - q['rx'][j]) for j in range(n)]
        t = lambda v: -sg * v
        x['cmd steady turn'] = t(q['ru'][0]); x['cmd bias'] = t(-q['b0'])
        x['cmd board roll'] = t(fb[0] + fb[1]); x['cmd body bank'] = t(fb[2] + fb[3]); x['cmd turn'] = t(fb[4] + fb[5])
        x['cmd other'] = t(sum(fb[6:])); x['cmd raw'] = t(q['raw']); x['cmd sum less raw'] = t(q['ru'][0] - q['b0'] + sum(fb) - q['raw'])
        x['ref roll'] = t(math.degrees(q['rx'][0])); x['ref bank'] = t(math.degrees(q['rx'][2])); x['ref yaw rate'] = t(math.degrees(q['rx'][4]))
        x['est roll'] = t(math.degrees(q['xh'][0])); x['est bank'] = t(math.degrees(q['xh'][2])); x['est yaw rate'] = t(math.degrees(q['xh'][4]))
        x['gain roll'] = q['k0'][0]; x['gain bank'] = q['k0'][2]; x['gain yaw'] = q['k0'][4]
        x['picture roll accel per rad of roll'] = q['ph1'][0] * 60 if 'ph1' in q else float('nan')
        if 'k1' in q:
            x['twist asked'] = t(q['raw1']); x['twist sent'] = t(q['sent1']); x['twist clamp'] = q['tl']
    return x


def gather(sets):
    out = []
    for name in sets:
        key = name
        if use_lq:
            R = ld.load('new', 'L' if name == 'C' else 'PT', seeds)
        else:
            R = ld.load(src, name, seeds)
        for rk, e in sorted(R.items()):
            cls, t = ep.fall_class(e); end = ep.end_step(e)
            for d in ep.deep_leans(e):
                if d['z'] is None: continue
                z, sg = d['z'], d['sg']; ell = ceiling_for(e['f'][z]['vW'])
                rows = {}
                stop = d['up'] if d['up'] is not None else end
                for k in range(z - 18, stop + 1):
                    if k >= end - 6: break
                    s = step(e, k, sg, ell)
                    if s: rows[k - z] = s
                out.append({'set': name, 'key': rk[1:], 'out': d['out'], 'class': cls, 'z': z, 'rows': rows})
    return out


def table(leans, title, keys, fmt='{:8.1f}'):
    print(f'\n-- {title}')
    for lab in ('fell', 'back'):
        g = [l for l in leans if l['out'] == lab]
        print(f'  {"that fell first" if lab == "fell" else "that came back"} ({len(g)})')
        print('    ' + ' ' * 30 + ''.join(f'{o / 60:+8.1f}' for o in OFFS))
        print('    ' + f'{"n":30s}' + ''.join(f'{sum(1 for l in g if o in l["rows"]):8d}' for o in OFFS))
        for kx in keys:
            vals = [med([l['rows'][o][kx] for l in g if o in l['rows'] and kx in l['rows'][o] and l['rows'][o][kx] == l['rows'][o][kx]]) for o in OFFS]
            print('    ' + f'{kx:30s}' + ''.join(fmt.format(v) for v in vals))


def checks(leans, title):
    print(f'\n== checks on {title}')
    allr = [s for l in leans for s in l['rows'].values()]
    gaps = sorted(abs(s['push'] + s['water']) for s in allr)
    print(f'  M1: |push + water| on the steps from z - 0.3 s to the end of the lean: n {len(gaps)}, median {med(gaps):.2f} N m, 90th percentile {gaps[int(0.9 * (len(gaps) - 1))]:.2f}, share under 5 N m {sum(g < 5 for g in gaps) / len(gaps):.3f}')
    d1 = sorted(s['push'] - s['ankle torque'] for s in allr); d2 = sorted(s['push'] - s['load bw'] * BW * s['copX'] for s in allr)
    print(f'      the push less the ankle\'s torque: median {med(d1):+.2f} N m (10th to 90th percentile {d1[int(0.1 * (len(d1) - 1))]:+.1f} to {d1[int(0.9 * (len(d1) - 1))]:+.1f}); the push less the feet\'s load x their centre of pressure: median {med(d2):+.2f} N m ({d2[int(0.1 * (len(d2) - 1))]:+.1f} to {d2[int(0.9 * (len(d2) - 1))]:+.1f})')
    for lab in ('fell', 'back'):
        g = [l for l in leans if l['out'] == lab]
        print(f'      the feet\'s centre of pressure wanted at or past their own edge (0.13 m), leans {"that fell first" if lab == "fell" else "that came back"}, at each offset: ' + ', '.join(f'{sum(l["rows"][o]["feet at their edge"] for l in g if o in l["rows"])} of {sum(1 for l in g if o in l["rows"])}' for o in OFFS))
    deep = [s for s in allr if s['rail'] >= 30]
    res = sorted(s['m3 residual'] for s in deep)
    print(f'  M3: lean less deck less (rest + ankle torque / 800), steps with the rail at 30 deg or more: n {len(res)}, median {med(res):+.2f} deg, 10th to 90th percentile {res[int(0.1 * (len(res) - 1))]:+.2f} to {res[int(0.9 * (len(res) - 1))]:+.2f}; the damper\'s share of the torque, median {med([s["damper"] / s["ankle torque"] for s in deep if abs(s["ankle torque"]) > 1]):.3f}')
    m4 = {}
    for lab in ('fell', 'back'):
        v = []
        for l in leans:
            if l['out'] != lab: continue
            w = [l['rows'][o]['rest less rest*'] for o in range(0, 19) if o in l['rows']]
            if w: v.append(st.mean(w))
        m4[lab] = v
    mb = med(m4['back'])
    print(f'  M4: the rest less rest*, mean over z to z + 0.3 s, per lean: falls median {med(m4["fell"]):+.4f} rad (n {len(m4["fell"])}), come-backs {mb:+.4f} rad (n {len(m4["back"])}); falls above the come-backs\' median: {sum(x > mb for x in m4["fell"])} of {len(m4["fell"])}')
    for a, b in ((0, 6), (6, 12), (12, 18), (18, 24), (24, 36)):
        r = []
        for lab in ('fell', 'back'):
            v = []
            for l in leans:
                if l['out'] != lab: continue
                w = [l['rows'][o]['rest less rest*'] for o in range(a, b + 1) if o in l['rows']]
                if w: v.append(st.mean(w))
            r.append((med(v), len(v)))
        print(f'      window {a / 60:+.1f} to {b / 60:+.1f} s: falls {r[0][0]:+.4f} (n {r[0][1]}), come-backs {r[1][0]:+.4f} (n {r[1][1]})')
    if use_lq:
        print('  M5: the change of each part of the rest asked since z - 0.1 s, median over the leans (rad, + toward the turn):')
        parts = ('cmd steady turn', 'cmd bias', 'cmd board roll', 'cmd body bank', 'cmd turn', 'cmd other', 'cmd raw')
        for lab in ('fell', 'back'):
            g = [l for l in leans if l['out'] == lab and -6 in l['rows'] and 'cmd raw' in l['rows'][-6]]
            print(f'    {"that fell first" if lab == "fell" else "that came back"} ({len(g)})' + ''.join(f'{o / 60:+9.1f}' for o in (0, 6, 12, 18, 24)))
            for pz in parts:
                vals = [med([l['rows'][o][pz] - l['rows'][-6][pz] for l in g if o in l['rows'] and pz in l['rows'][o]]) for o in (0, 6, 12, 18, 24)]
                print('      ' + f'{pz:28s}' + ''.join(f'{v:+9.4f}' for v in vals))
            print('      ' + f'{"n":28s}' + ''.join(f'{sum(1 for l in g if o in l["rows"] and "cmd raw" in l["rows"][o]):9d}' for o in (0, 6, 12, 18, 24)))


which = sys.argv[sys.argv.index('--set') + 1] if '--set' in sys.argv else None
groups = ((('C',), 'the climbs alone'), (('T2', 'C'), 'T2 and C together')) if which is None else (((which,), which),) if which != 'both' else ((('T2', 'C'), 'T2 and C together'),)
rows_label = "this round's lq rows" if use_lq else src
for sets, title in groups:
    L = gather(sets)
    print(f'\n\n######## {title}: {len(L)} deep leans, {sum(l["out"] == "fell" for l in L)} fell first, {sum(l["out"] == "back" for l in L)} came back (seeds {seeds[0]} to {seeds[-1]}, {rows_label})')
    table(L, 'the turn', ('stick', 'ask', 'lean', 'deck', 'rail', 'schedule rail', 'lean rate', 'deck rate', 'yaw rate', 'speed'))
    table(L, 'the hull by term, N m (+ pushes the inside rail down)', WATER + ('qGy', 'water', 'push', 'board'))
    table(L, 'the yaw side: moments on the board about the vertical, N m (+ into the turn)', ('yaw: rider', 'yaw: twist joint', 'twist torque sent', 'twist angle', 'yaw: fins', 'yaw: pressure', 'yaw: rails', 'yaw: added mass', 'yaw: radiation', 'yaw: friction', 'yaw: board', 'course rate', 'path lean', 'lean less path lean'))
    table(L, 'the push as load x lever, and the hull\'s lever', ('load bw', 'push lever', 'copX', 'hull lever', 'weight line', 'weight line less CoP', 'capture point', 'margin', 'leg'), '{:8.3f}')
    table(L, 'the ankle', ('ankle torque', 'spring', 'damper', 'lean less deck', 'felt tilt on deck'))
    table(L, 'the ankle\'s rest, rad', ('rest', 'rest asked', 'rest*', 'rest less rest*', 'room', 'bite', 'at range'), '{:8.3f}')
    table(L, 'the picture beside the board, deg and deg/s', ('picture roll less board', 'picture bank less body', 'picture yaw less board', 'ahead roll less board 0.25 s on', 'ahead bank less body 0.25 s on'))
    if use_lq:
        table(L, 'the rest asked by part, rad (+ toward the turn)', ('cmd steady turn', 'cmd bias', 'cmd board roll', 'cmd body bank', 'cmd turn', 'cmd other', 'cmd raw', 'cmd sum less raw'), '{:8.3f}')
        table(L, 'the balance\'s aim and estimate, deg and deg/s', ('ref roll', 'est roll', 'ref bank', 'est bank', 'ref yaw rate', 'est yaw rate', 'picture roll accel per rad of roll', 'twist asked', 'twist sent', 'twist clamp'))
        table(L, 'the ankle\'s gains (rad of rest per rad or rad/s)', ('gain roll', 'gain bank', 'gain yaw'), '{:8.3f}')
    checks(L, title)
