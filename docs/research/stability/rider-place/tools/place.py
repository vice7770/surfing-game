"""3.8y: where the game's surfer stands along the board in the deep window and before the falls, in or out of the lab's
band (REGISTRATION.md §4), what sets his place (§5), the pull's sag on the bench (§6), and the mapping's proof on one frame
(§1).

usage: python3 -I place.py <band.json> [bench ...]   (default b1 m8; MAP=Cz|Gz, BAND=B|H, DETAIL=1 for every ride)
"""
import json
import math
import os
import statistics as st
import sys

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
HALF = 0.889
MID = 0.615
GRAV = 9.81
GROUP = {'b1': 'big', 'm8': 'med'}
DETAIL = os.environ.get('DETAIL') == '1'


def side(script):
    return 1 if script.endswith(':left') else -1 if script.endswith(':right') else 0


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else None


def fmt(x, n=3, sign=True):
    return '-' if x is None else (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')


def load(bench, arm):
    g = GROUP[bench]
    labels = {}
    for line in open(f'{S}/38u/runs/{bench}/{arm}/rides.jsonl'):
        r = json.loads(line)
        labels[r['id']] = r
    rides = {}
    for seed in (1, 2, 3):
        p = f'{S}/38y/runs/{bench}/{arm}/{g}_s{seed}.jsonl'
        if not os.path.exists(p) or '"kind":"done"' not in open(p).read()[-400:]:
            print(f'(skipped {bench} {arm} s{seed}: not done)')
            continue
        for line in open(p):
            if line[9:11] not in ('f"', 'o"', 'b"', 'p"'):
                continue
            d = json.loads(line)
            if d.get('script') in (None, 'twin'):
                continue
            rid = f'{g}:s{seed}:w{d["wave"]}:{d["script"]}'
            k = round(d['tS'] * 60)
            fr = rides.setdefault(rid, {}).setdefault(k, {'tS': d['tS']})
            fr[d['kind']] = d
    return labels, rides


# Amendment B: GRID=ext matches the speed to the nearest of 4-12 m/s (off under 3.5 and from 12.5); the registered grid is 5-7.
EXT = os.environ.get('GRID') == 'ext'


def cell_of(vw, rail):
    lo, hi = (3.5, 12.5) if EXT else (4.5, 7.5)
    if vw is None or rail is None or vw < lo or vw >= hi or rail < 27.5:
        return None
    v = int(math.floor(vw + 0.5))
    rl = 30 if rail < 35 else 40 if rail < 42.5 else 45
    return f'{v}|{rl}'


def verdict(z, band, m=0.025):
    """in / behind / ahead / noband, and the distance outside (m, + ahead, - behind). m: the margin (0.025 on the places;
    0 on the load-line bands, whose margins are built in)."""
    if not band:
        return 'noband', None
    for lo, hi in band:
        if lo - m - 1e-9 <= z <= hi + m + 1e-9:
            return 'in', 0.0
    lo = min(p[0] for p in band) - m
    hi = max(p[1] for p in band) + m
    if z < lo:
        return 'behind', z - lo
    if z > hi:
        return 'ahead', z - hi
    # between pieces: the nearer edge
    edges = [e for p in band for e in (p[0] - m, p[1] + m)]
    e = min(edges, key=lambda x: abs(z - x))
    return ('behind' if z < e else 'ahead'), z - e


def judge(frames, bands, key, which):
    """frames: list of frame dicts; returns ride verdict, counts and the frames' places."""
    counts = {'in': 0, 'behind': 0, 'ahead': 0, 'noband': 0, 'off': 0}
    dists, zs = [], []
    for fr in frames:
        c = cell_of(fr['vW'], fr['rail'])
        z = fr[key]
        if z is None:
            continue
        zs.append(z)
        if c is None:
            counts['off'] += 1
            continue
        # Amendment A: MAP=Gz is judged on the load-line band (BG/HG); MAP=GzRaw on the places' band (the registered §4
        # check, which compares unlike quantities).
        if key == 'Gz':
            v, d = verdict(z, bands[c][which + 'G'], 0.0)
        else:
            v, d = verdict(z, bands[c][which])
        counts[v] += 1
        if d is not None:
            dists.append(d)
    on = sum(counts[k] for k in ('in', 'behind', 'ahead', 'noband'))
    if on == 0:
        return 'off', counts, zs, dists
    if counts['in'] * 2 >= on:
        return 'in', counts, zs, dists
    return max(('behind', 'ahead', 'noband'), key=lambda k: counts[k]), counts, zs, dists


def frame(fr, s):
    f, o, b, p = fr.get('f'), fr.get('o'), fr.get('b'), fr.get('p')
    if not (f and o and p):
        return None
    g = lambda k: None if p.get(k) is None else p[k] - HALF
    ch = None
    if p.get('q') and p.get('xr'):
        x, y, z, w = p['q']
        fwd = (2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y))
        ch = sum((p['xr'][i] - p['xc'][i]) * fwd[i] for i in range(3)) + p['scz']
    return {'Ch': ch, 'tS': fr['tS'], 'vW': f.get('vW'), 'rail': s * o['rail'], 'Cz': g('Cz'), 'Gz': g('Gz'), 'GzRaw': g('Gz'), 'Nz': g('Nz'), 'Sz': g('Sz'), 'Lz': g('Lz'),
            'hC': p.get('hC'), 'trm': p.get('trm'), 'pit': p.get('pit'), 'pitS': pitch_to_surface(b), 'b': b, 'f': f, 'o': o, 'p': p}


def pitch_to_surface(b):
    """Descriptive (not registered): the board's pitch against the local surface along its heading, deg (nose up +)."""
    if not b or not b.get('bf') or not b.get('sl'):
        return None
    fx, fy, fz = b['bf']
    h = math.hypot(fx, fz) or 1.0
    rise = b['sl'][0] * fx / h + b['sl'][1] * fz / h
    return math.degrees(math.asin(max(-1.0, min(1.0, fy)))) - math.degrees(math.atan(rise))


def H(fr, t):
    a, b = fr.get(60), fr.get(round(t * 60))
    if not a or not b or 'o' not in a or 'o' not in b:
        return None
    return (b['o']['hdg'] - a['o']['hdg'] + 180) % 360 - 180


def sag(fr_by_k, k0, s, dt):
    """G at dt after frame k0: through-water path rate (±0.05 s mean) and the yaw-rate read."""
    k = k0 + round(dt * 60)
    ks = range(k - 3, k + 4)
    heads = {}
    for j in range(k - 4, k + 4):
        x = fr_by_k.get(j)
        if not x or 'b' not in x:
            continue
        vb, w = x['b']['vb'], x['b']['w']
        heads[j] = (math.atan2(vb[0] - w[0], vb[2] - w[2]), math.hypot(vb[0] - w[0], vb[2] - w[2]))
    rates = []
    for j in ks:
        if j in heads and j - 1 in heads:
            d = heads[j][0] - heads[j - 1][0]
            d = (d + math.pi) % (2 * math.pi) - math.pi
            rates.append(d * 60)
    c = fr_by_k.get(k)
    if not rates or not c or 'o' not in c or k not in heads:
        return None
    rail = s * c['o']['rail']
    if rail <= 0:
        return {'G': None, 'Gy': None, 'rail': rail}
    tan = math.tan(math.radians(rail))
    G = heads[k][1] * s * st.mean(rates) / (GRAV * tan)
    yaws = [s * math.radians(fr_by_k[j]['f']['yaw']) for j in ks if j in fr_by_k and 'f' in fr_by_k[j]]
    Gy = heads[k][1] * st.mean(yaws) / (GRAV * tan) if yaws else None
    return {'G': G, 'Gy': Gy, 'rail': rail}


def main():
    band_path = sys.argv[1]
    bands = json.load(open(band_path))
    lab = {}
    lab_rows = os.environ.get('LAB', f'{S}/38y/lab/off.jsonl')
    for line in open(lab_rows):
        d = json.loads(line)
        if d['kind'] == 'cell':
            lab[(f"{d['v']}|{d['rail']}", round(d['z'], 2))] = d
    key = os.environ.get('MAP', 'Cz')
    which = os.environ.get('BAND', 'B')
    print(f'# 3.8y place reader: map {key}, band {which} ({band_path})\n')
    proof_done = False
    for bench in sys.argv[2:] or ['b1', 'm8']:
        for arm in ('A0', 'U3'):
            labels, rides = load(bench, arm)
            res = {}
            for rid in sorted(rides, key=lambda x: (int(x.split(':')[1][1:]), int(x.split(':')[2][1:]), x)):
                s = side(rid)
                fr = rides[rid]
                lab_ = labels.get(rid, {})
                ks = sorted(fr)
                start = next((k for k in ks if fr[k]['tS'] >= 1.0 - 1e-9 and 'o' in fr[k] and s * fr[k]['o']['rail'] >= 27.5), None)
                rec = {'id': rid, 'label': lab_, 'H25': None, 'start': None}
                h = H(fr, 2.5)
                rec['H25'] = None if h is None else s * h
                rec['maxRail'] = max((s * fr[k]['o']['rail'] for k in ks if 'o' in fr[k] and fr[k]['tS'] >= 1.0), default=None)
                if start is not None:
                    win = [frame(fr[k], s) for k in range(start, start + 31) if k in fr]
                    win = [w for w in win if w]
                    rec['start'] = fr[start]['tS']
                    rec['win'] = win
                    rec['sag'] = {dt: sag(fr, start, s, dt) for dt in (0.1, 0.25, 0.5, 1.0)}
                    if win:
                        c = cell_of(med([w['vW'] for w in win]), med([w['rail'] for w in win]))
                        zm = med([w['Cz'] for w in win])
                        if c is not None and zm is not None:
                            zg = round(min(0.05, max(-0.35, round(zm / 0.05) * 0.05)), 2)
                            d = lab.get((c, zg))
                            if d:
                                rec['labRise'] = {0.1: d['rise'].get('G0.1'), 0.25: d['rise'].get('G0.25'), 0.5: d['rise'].get('G0.5'), 1.0: d['rise'].get('G1')}
                    if not proof_done and bench == 'b1' and arm == 'A0' and rid.startswith('big:s1:') and rid.endswith('compress:left') and win:
                        proof_done = True
                        p = win[0]['p']
                        x, y, z, w = p['q']
                        fwd = (2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y))
                        along = sum((p['xr'][i] - p['xc'][i]) * fwd[i] for i in range(3)) + p['scz']
                        print(f"## The mapping's proof on one game frame: {rid} tS {win[0]['tS']}\n")
                        print(f"p row: Cz {p['Cz']} (from the tail), Gz {p['Gz']}, Nz {p['Nz']}, Sz {p['Sz']}, hC {p['hC']}, L {p['Lb']}, xr {p['xr']}, xc {p['xc']}, q {p['q']}, scz {p['scz']}")
                        print(f"by hand: (xr - xc) . forward(q) + scz = {along:.6f} m (board frame z); Cz - L/2 = {p['Cz'] - p['Lb'] / 2:.6f}; difference {along - (p['Cz'] - p['Lb'] / 2):+.2e}\n")
                fall_at = lab_.get('fellAt') if lab_.get('fell') else None
                if fall_at is not None:
                    fw = [frame(fr[k], s) for k in ks if fall_at - 0.5 - 1e-9 <= fr[k]['tS'] <= fall_at - 0.25 + 1e-9]
                    rec['fallWin'] = [w for w in fw if w]
                res[rid] = rec
            report(bench, arm, res, bands, key, which, lab)


def report(bench, arm, res, bands, key, which, lab):
    print(f'## {bench} {arm}: {len(res)} steered rides with standing rows\n')
    withH = [r for r in res.values() if r['H25'] is not None]
    withH.sort(key=lambda r: r['H25'])
    n3 = len(withH) // 3
    least = {r['id'] for r in withH[:n3]}
    most = {r['id'] for r in withH[len(withH) - n3:]}
    def lasting(r):
        l = r['label']
        return l.get('stood') and not l.get('fell') and not l.get('cut')
    def fall_after(r):
        l = r['label']
        return l.get('fell') and l.get('cause') == 'balance' and l.get('fellAt') is not None and l['fellAt'] >= 2.0
    groups = []
    if bench == 'b1':
        groups += [('(a) turn least (bottom third of H by tS 2.5)', lambda r: r['id'] in least), ('(b) turn most (top third)', lambda r: r['id'] in most)]
    groups += [('(c) balance falls after the release', fall_after), ('(d) last the hold', lasting), ('all steered', lambda r: True)]
    print(f'H by tS 2.5 thirds: {n3} rides each of {len(withH)} with H; least H <= {withH[n3 - 1]["H25"]:.1f} deg, most H >= {withH[len(withH) - n3]["H25"]:.1f} deg\n' if n3 else '')
    print(f'| group | rides | deep window | in | behind | ahead | no band | off grid | shallow | median z ({key}) | median outside | median vW | median rail |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for name, test in groups:
        rs = [r for r in res.values() if test(r)]
        c = {'in': 0, 'behind': 0, 'ahead': 0, 'noband': 0, 'off': 0}
        zs, outs, vws, rails = [], [], [], []
        shallow = 0
        for r in rs:
            if not r.get('win'):
                shallow += 1
                continue
            v, counts, z, d = judge(r['win'], bands, key, which)
            c[v] += 1
            zs.append(med(z))
            if v != 'in' and d:
                outs.append(med(d))
            vws.append(med([w['vW'] for w in r['win']]))
            rails.append(med([w['rail'] for w in r['win']]))
        deep = len(rs) - shallow
        print(f"| {name} | {len(rs)} | {deep} | {c['in']} | {c['behind']} | {c['ahead']} | {c['noband']} | {c['off']} | {shallow} | {fmt(med(zs))} | {fmt(med(outs))} | {fmt(med(vws), 2, False)} | {fmt(med(rails), 1, False)} |")
    print('\n### What sets his place in the deep window (medians over rides of each ride\'s window median; m, z frame)\n')
    print('| group | Cz | Gz | Nz | Sz - feet middle | Cz - Sz (posture) | Nz - Sz (trim reach) | trim | hC | pitch | pitch to surface | Lz | Gz - Lz |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for name, test in groups:
        rs = [r for r in res.values() if test(r) and r.get('win')]
        def m(f):
            return med([med([f(w) for w in r['win']]) for r in rs])
        sub = lambda a, b: lambda w: None if w[a] is None or w[b] is None else w[a] - w[b]
        print(f"| {name} | {fmt(m(lambda w: w['Cz']))} | {fmt(m(lambda w: w['Gz']))} | {fmt(m(lambda w: w['Nz']))} | {fmt(m(lambda w: None if w['Sz'] is None else w['Sz'] + HALF - MID))} | "
              f"{fmt(m(sub('Cz', 'Sz')))} | {fmt(m(sub('Nz', 'Sz')))} | {fmt(m(lambda w: w['trm']), 2)} | {fmt(m(lambda w: w['hC']), 3, False)} | {fmt(m(lambda w: w['pit']), 1)} | {fmt(m(lambda w: w['pitS']), 1)} | {fmt(m(lambda w: w['Lz']))} | {fmt(m(sub('Gz', 'Lz')))} |")
    # Descriptive (not registered): the board's pitch to the surface against the lab's pitch on the places that pull (e window).
    print('\n### Descriptive: the board\'s pitch to the surface against the lab\'s early pitch on the places that pull (frames)\n')
    print('| group | on-grid frames | below the band (flatter) | in | above (nose higher) | no band | median pitch | median lab band |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for name, test in groups:
        c = {'below': 0, 'in': 0, 'above': 0, 'noband': 0}
        ps, mids = [], []
        for r in res.values():
            if not (test(r) and r.get('win')):
                continue
            for w in r['win']:
                cell = cell_of(w['vW'], w['rail'])
                if cell is None or w['pitS'] is None:
                    continue
                pl = [lab[(cell, round(z, 2))]['e']['pitch'] for lo, hi in bands[cell]['B'] for z in [lo + 0.05 * i for i in range(int(round((hi - lo) / 0.05)) + 1)] if (cell, round(z, 2)) in lab]
                ps.append(w['pitS'])
                if not pl:
                    c['noband'] += 1
                    continue
                mids.append((min(pl) + max(pl)) / 2)
                c['below' if w['pitS'] < min(pl) else 'above' if w['pitS'] > max(pl) else 'in'] += 1
        print(f"| {name} | {sum(c.values())} | {c['below']} | {c['in']} | {c['above']} | {c['noband']} | {fmt(med(ps), 1)} | {fmt(med(mids), 1)} |")
    # The falls' windows.
    print('\n### The balance falls after the release: the window fellAt - 0.5 to - 0.25 s\n')
    print('| ride | fellAt | frames | in | behind | ahead | no band | off grid | shallow (rail < 27.5) | median z | median vW | median rail | Gz | Nz | pitch |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    tot = {'in': 0, 'behind': 0, 'ahead': 0, 'noband': 0, 'off': 0, 'shallow': 0}
    for r in res.values():
        l = r['label']
        if not (l.get('fell') and l.get('cause') == 'balance' and (l.get('fellAt') or 0) >= 2.0):
            continue
        fw = r.get('fallWin') or []
        deep = [w for w in fw if w['rail'] is not None and w['rail'] >= 27.5]
        sh = len(fw) - len(deep)
        v, counts, z, d = judge(deep, bands, key, which) if deep else ('shallow', {'in': 0, 'behind': 0, 'ahead': 0, 'noband': 0, 'off': 0}, [], [])
        tot[v if v in tot else 'shallow'] += 1
        print(f"| {r['id']} | {l['fellAt']:.2f} | {len(fw)} | {counts['in']} | {counts['behind']} | {counts['ahead']} | {counts['noband']} | {counts['off']} | {sh} | {fmt(med([w[key] for w in fw]))} | {fmt(med([w['vW'] for w in fw]), 2, False)} | {fmt(med([w['rail'] for w in fw]), 1, False)} | {fmt(med([w['Gz'] for w in fw]))} | {fmt(med([w['Nz'] for w in fw]))} | {fmt(med([w['pit'] for w in fw]), 1)} |")
    print(f'\nfalls by ride verdict: {tot}\n')
    # The pull's sag.
    if bench == 'b1':
        print('### The pull\'s sag on the bench (Compress turns with a deep window; G after the deep rail is set)\n')
        print('| after | n | G (path through water) median [IQR] | G (yaw rate) median | rail median | the lab at the matched cell and place: median |')
        print('| --- | --- | --- | --- | --- | --- |')
        for dt in (0.1, 0.25, 0.5, 1.0):
            gs, gy, rl, lb = [], [], [], []
            for r in res.values():
                if not r.get('win'):
                    continue
                fr = r['_fr'] if '_fr' in r else None
                x = r.get('sag', {}).get(dt)
                if x is None:
                    continue
                if x['G'] is not None:
                    gs.append(x['G'])
                if x['Gy'] is not None:
                    gy.append(x['Gy'])
                rl.append(x['rail'])
                if r.get('labRise') and r['labRise'].get(dt) is not None:
                    lb.append(r['labRise'][dt])
            q = st.quantiles(gs, n=4) if len(gs) >= 4 else [None, None, None]
            print(f"| +{dt} s | {len(gs)} | {fmt(med(gs), 2, False)} [{fmt(q[0], 2, False)}, {fmt(q[2], 2, False)}] | {fmt(med(gy), 2, False)} | {fmt(med(rl), 1, False)} | {fmt(med(lb), 2, False)} ({len(lb)}) |")
        print()
    if DETAIL:
        print('### Every ride\n')
        print('| ride | label | H 2.5 | max rail | start | verdict Cz | verdict Gz | z Cz | z Gz | vW | rail | cell |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for r in res.values():
            l = r['label']
            lt = 'last' if (l.get('stood') and not l.get('fell') and not l.get('cut')) else f"{l.get('cause')}@{l.get('fellAt')}" if l.get('fell') else 'cut' if l.get('cut') else '?'
            if r.get('win'):
                v1 = judge(r['win'], bands, 'Cz', which)
                v2 = judge(r['win'], bands, 'Gz', which)
                vw = med([w['vW'] for w in r['win']]); rl = med([w['rail'] for w in r['win']])
                print(f"| {r['id']} | {lt} | {fmt(r['H25'], 1)} | {fmt(r['maxRail'], 1, False)} | {r['start']} | {v1[0]} | {v2[0]} | {fmt(med(v1[2]))} | {fmt(med(v2[2]))} | {fmt(vw, 2, False)} | {fmt(rl, 1, False)} | {cell_of(vw, rl)} |")
            else:
                print(f"| {r['id']} | {lt} | {fmt(r['H25'], 1)} | {fmt(r['maxRail'], 1, False)} | - | shallow | shallow | - | - | - | - | - |")
        print()


if __name__ == '__main__':
    main()
