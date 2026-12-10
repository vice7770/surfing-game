"""3.9p hand-back 1: post-hoc reads (not gated). Read only. usage: R39P=... python3 -I hb1.py <what> [cell]"""
import json, math, os, sys, statistics, pickle
from collections import defaultdict
A = os.environ['R39P'].rstrip('/')
BW = 73 * 9.81
def med(x): return statistics.median(x) if x else float('nan')
def load(cell, seed):
    pk = f'{A}/ana/pk_{cell.replace("/", "-")}_s{seed}.pk'
    if os.path.exists(pk): return pickle.load(open(pk, 'rb'))
    rides = defaultdict(lambda: {'f': [], 'b': [], 's': None})
    for line in open(f'{A}/runs/{cell}/big_s{seed}.jsonl'):
        r = json.loads(line); k = r.get('kind')
        if k in ('f', 'b'): rides[(r['script'], r['wave'])][k].append(r)
        elif k == 'summary' and r.get('stand') is not None: rides[(r['script'], r['wave'])]['s'] = r
    out = {k: dict(v) for k, v in rides.items() if v['s'] is not None}
    pickle.dump(out, open(pk, 'wb')); return out
def fell(r): return r['s']['fellAfterStand'] is not None and r['s']['fellAfterStand'] <= 5.0 + 1e-6
def pairs(cell, st, seeds=(1, 2, 3)):
    out = []
    for sd in seeds:
        R = load(cell, sd)
        for (sc, w), h in R.items():
            if sc != f'hold:{st}': continue
            p = R.get((f'pump:{st}', w))
            if p and p['s'].get('standSea') == h['s'].get('standSea'): out.append((sd, w, p, h))
    return out
def win(r): return [x for x in r['f'] if x.get('res') is not None and 1.0 - 1e-9 <= x['tS'] <= 5.0 + 1e-9]
def low(r):
    w = win(r); return min(w, key=lambda x: x['res']) if w else None
def idx(rows): return {round(x['tS'] * 60): x for x in rows}
def pitch(b): return math.degrees(math.asin(max(-1, min(1, b['bf'][1]))))
def phase(p, row):
    n = round(row['tS'] * 60); F = idx(p['f'])
    fp = row.get('fp') or {}
    if fp.get('on') == 1:
        T = fp.get('T') or 0.6
        tau = fp['ck'] / T
        return f"pump {fp['n']} tau {tau:.2f} ({'down' if tau < 0.5 else 'up'})", fp['n']
    if fp.get('g') == 1: return f"gate wait {fp['gw']:.3f}", None
    k = n - 1
    while k in F and (F[k].get('fp') or {}).get('on') != 1 and k > n - 400: k -= 1
    if k in F and (F[k].get('fp') or {}).get('on') == 1:
        return f"{(n - k) / 60:.2f} s after pump {F[k]['fp']['n']}", F[k]['fp']['n']
    return 'before the first pump', None
def anatomy(cell='N/legs'):
    for st in ('normal', 'crouch72', 'compress', 'crouch'):
        P = pairs(cell, st); rows = []
        for sd, w, p, h in P:
            lp, lh = low(p), low(h)
            why = []
            if not fell(h) and fell(p): why.append('lost')
            if fell(h) and fell(p) and h['s']['cause'] == 'balance' and p['s']['fellAfterStand'] <= h['s']['fellAfterStand'] - 0.25: why.append('sooner')
            if lp and lh and lp['res'] < lh['res'] - 0.10: why.append('reserve')
            if not why: continue
            ph, k = phase(p, lp)
            B = idx(p['b']); H = idx(h['b']); n = round(lp['tS'] * 60)
            nose = pitch(B[n]) - pitch(H[n]) if n in B and n in H else float('nan')
            HF = idx(h['f'])
            hl = HF.get(n)
            # feet low over the pump that holds (or last held) the low
            fl = [x['fp']['nf'] / BW for x in p['f'] if (x.get('fp') or {}).get('on') == 1 and x['fp']['n'] == k] if k else []
            le_p = (lp.get('fp') or {}).get('le'); le_h = (hl.get('fp') or {}).get('le') if hl else None
            rows.append((sd, w, why, lh, lp, ph, nose, fl, le_p, le_h, hl))
        print(f'## {cell} {st}: {len(rows)} regressions of {len(P)} pairs')
        lims = defaultdict(int)
        for sd, w, why, lh, lp, ph, nose, fl, le_p, le_h, hl in rows:
            lims[(lh['lim'], lp['lim'])] += 1
            hres = hl['res'] if hl else float('nan')
            print(f"  s{sd} w{w:<2} {','.join(why):8s} hold low {lh['res']:.2f}@{lh['tS']:.2f} {lh['lim']:6s} | pump low {lp['res']:.2f}@{lp['tS']:.2f} {lp['lim']:6s}"
                  f" mg {lp['mg']:.2f} kn {lp['kn']:.2f} gr {lp['gr']:.2f} (hold same frame res {hres:.2f}) | {ph} | feet {(lp['fp']['nf']/BW):.2f}"
                  f" (pump low {min(fl) if fl else float('nan'):.2f}) | nose {nose:+.1f} | le {le_p:.3f} vs {le_h if le_h is not None else float('nan'):.3f}")
        print('  limit (hold low, pump low):', dict(lims))
def perpump(cell='N/legs'):
    for st in ('normal', 'crouch72', 'compress'):
        P = pairs(cell, st)
        acc = defaultdict(lambda: defaultdict(list))
        for sd, w, p, h in P:
            HF = idx(h['f']); HB = idx(h['b']); PB = idx(p['b'])
            by = defaultdict(list)
            for x in p['f']:
                fp = x.get('fp') or {}
                if fp.get('on') == 1: by[fp['n']].append(x)
            for k, rows in by.items():
                if len(rows) < 30 or not all('res' in x for x in rows): continue
                le0 = rows[0]['fp']['le']
                hle = [HF[round(x['tS']*60)]['fp']['le'] for x in rows if round(x['tS']*60) in HF and HF[round(x['tS']*60)].get('fp')]
                a = acc[k]
                a['de'].append(max(x['fp']['de'] for x in rows))
                a['t0'].append(rows[0]['tS'])
                a['drop'].append(le0 - min(x['fp']['le'] for x in rows))
                a['lemin'].append(min(x['fp']['le'] for x in rows) - (min(hle) if hle else 0))
                # overshoot below the profile: le - (le0 - dip)
                a['lag'].append(max((le0 - x['fp']['dp']) - x['fp']['le'] for x in rows))
                a['nfmax'].append(max(x['fp']['nf'] for x in rows) / BW)
                a['nfmin'].append(min(x['fp']['nf'] for x in rows) / BW)
                a['dres'].append(min(x['res'] for x in rows if 'res' in x) - min(HF[round(x['tS']*60)]['res'] for x in rows if round(x['tS']*60) in HF and 'res' in HF[round(x['tS']*60)]))
                a['dmg'].append(min(x['mg'] for x in rows if 'mg' in x) - min(HF[round(x['tS']*60)]['mg'] for x in rows if round(x['tS']*60) in HF and 'mg' in HF[round(x['tS']*60)]))
                a['dkn'].append(min(x['kn'] for x in rows if 'kn' in x) - min(HF[round(x['tS']*60)]['kn'] for x in rows if round(x['tS']*60) in HF and 'kn' in HF[round(x['tS']*60)]))
                nz = [pitch(PB[round(x['tS']*60)]) - pitch(HB[round(x['tS']*60)]) for x in rows if round(x['tS']*60) in PB and round(x['tS']*60) in HB]
                a['nose'].append(max(nz) if nz else float('nan'))
                a['lr'].append(rows[0]['fp']['lr'])
                a['le0'].append(le0)
                a['lv0'].append(rows[0]['fp'].get('lr', 0))
        print(f'## {cell} {st}: per pump index, medians')
        print('  k  n  t0    D_eff  le0     drop   le-hold  overshoot  feet max/min   dres    dmargin dknee   nose')
        for k in sorted(acc):
            a = acc[k]
            print(f"  {k} {len(a['de']):2d} {med(a['t0']):.2f}  {med(a['de']):.3f}  {med(a['le0']):+.3f}  {med(a['drop']):.3f}  {med(a['lemin']):+.3f}   {med(a['lag']):.3f}      {med(a['nfmax']):.2f}/{med(a['nfmin']):.2f}    {med(a['dres']):+.3f}  {med(a['dmg']):+.3f}  {med(a['dkn']):+.3f}  {med(a['nose']):+.1f}")

def own(cell='N/legs'):
    """Per pump index: at the pump's start, pump - hold (nose deg, ff, aoc m, margin); within the pump, its own change (max nose - start nose, min margin - start margin)."""
    for st in ('normal', 'crouch72', 'compress'):
        acc = defaultdict(lambda: defaultdict(list))
        for sd, w, p, h in pairs(cell, st):
            HF = idx(h['f']); HB = idx(h['b']); PB = idx(p['b'])
            by = defaultdict(list)
            for x in p['f']:
                fp = x.get('fp') or {}
                if fp.get('on') == 1: by[fp['n']].append(x)
            for k, rows in by.items():
                if len(rows) < 30 or not all('mg' in x for x in rows): continue
                n0 = round(rows[0]['tS'] * 60)
                if n0 not in PB or n0 not in HB or n0 not in HF or 'mg' not in HF[n0]: continue
                a = acc[k]
                b0, hb0 = PB[n0], HB[n0]
                a['dnose0'].append(pitch(b0) - pitch(hb0))
                a['dff0'].append(b0['ff'] - hb0['ff'])
                a['daoc0'].append(b0['aoc'] - hb0['aoc'])
                a['dmg0'].append(rows[0]['mg'] - HF[n0]['mg'])
                nz = [pitch(PB[round(x['tS']*60)]) for x in rows if round(x['tS']*60) in PB]
                hz = [pitch(HB[round(x['tS']*60)]) for x in rows if round(x['tS']*60) in HB]
                a['ownnose'].append(max(nz) - nz[0])
                a['holdnose'].append(max(hz) - hz[0])
                a['ownmg'].append(min(x['mg'] for x in rows) - rows[0]['mg'])
                hm = [HF[round(x['tS']*60)]['mg'] for x in rows if round(x['tS']*60) in HF and 'mg' in HF[round(x['tS']*60)]]
                a['holdmg'].append(min(hm) - hm[0])
                sk = [PB[round(x['tS']*60)]['sy'] for x in rows if round(x['tS']*60) in PB]
                a['ownsink'].append(100 * (max(sk) - sk[0]))
        print(f'## {cell} {st}: per pump index, medians. At the start (pump - hold) | in the pump, its own change (pump; hold over the same frames)')
        print('  k  n  nose0  ff0     aoc0   margin0 | nose up own/hold   margin own/hold   sink own cm')
        for k in sorted(acc):
            a = acc[k]
            print(f"  {k} {len(a['dnose0']):2d} {med(a['dnose0']):+5.1f} {med(a['dff0']):+.3f} {med(a['daoc0']):+6.2f} {med(a['dmg0']):+.3f}  | {med(a['ownnose']):+.1f} / {med(a['holdnose']):+.1f}        {med(a['ownmg']):+.3f} / {med(a['holdmg']):+.3f}   {med(a['ownsink']):+.1f}")

def speed(cell='N/legs', verbose='0'):
    """Post-hoc, not gated. Pairs both standing to tS 5.0. (a) Jt/M at tS 5.0 (the push's own impulse, m/s); net vW at 5.0;
    (b) the mean net vW over tS 1.0-5.0; (c) along-crest (vAl) and shoreward (vSh) distance gained by tS 5.0, pump - hold, m;
    and the net vW averaged over each full pump (pump frames only, phase-free)."""
    for st in ('normal', 'crouch72', 'compress', 'crouch'):
        out = defaultdict(list); cyc = defaultdict(list)
        for sd, w, p, h in pairs(cell, st):
            F, H, PB, HB = idx(p['f']), idx(h['f']), idx(p['b']), idx(h['b'])
            if not all(n in F and n in H and F[n].get('at') == 1 and H[n].get('at') == 1 for n in range(0, 301)): continue
            jt = (F[300].get('fp') or {}).get('Jt', 0) / ((F[300].get('fp') or {}).get('M') or 1)
            net5 = F[300]['vW'] - H[300]['vW']
            mean = sum(F[n]['vW'] - H[n]['vW'] for n in range(60, 301)) / 241
            al = sum(PB[n]['vAl'] - HB[n]['vAl'] for n in range(0, 300) if n in PB and n in HB) / 60
            sh = sum(PB[n]['vSh'] - HB[n]['vSh'] for n in range(0, 300) if n in PB and n in HB) / 60
            gr = sum(F[n]['vG'] - H[n]['vG'] for n in range(0, 300)) / 60
            out['jt'].append(jt); out['net5'].append(net5); out['mean'].append(mean); out['al'].append(al); out['sh'].append(sh); out['gr'].append(gr)
            out['net4'].append(F[240]['vW'] - H[240]['vW'])
            if verbose == '1': print(f'    s{sd} w{w:<2} Jt/M {jt:+.3f}  net4 {out["net4"][-1]:+.3f} net5 {net5:+.3f}  mean1-5 {mean:+.3f}  along {al:+.2f} m  shore {sh:+.2f} m  ground {gr:+.2f} m')
            by = defaultdict(list)
            for n in range(0, 301):
                fp = F[n].get('fp') or {}
                if fp.get('on') == 1: by[fp['n']].append(n)
            for k, ns in by.items():
                T = (F[ns[0]].get('fp') or {}).get('T', 0.6)
                if len(ns) >= round(T * 60) - 1:
                    cyc[k].append(sum(F[n]['vW'] - H[n]['vW'] for n in ns) / len(ns))
        if out['jt']:
            print(f"{cell} {st:9s} n {len(out['jt']):2d}  (a) Jt/M at 5.0 med {med(out['jt']):+.3f} m/s | net vW 4.0 {med(out['net4']):+.3f}, 5.0 {med(out['net5']):+.3f} | (b) mean net 1.0-5.0 {med(out['mean']):+.3f} | (c) distance by 5.0: along {med(out['al']):+.2f} m, shoreward {med(out['sh']):+.2f} m, over ground {med(out['gr']):+.2f} m")
            print('    net vW averaged over each full pump, by pump index: ' + '  '.join(f'{k}: {med(v):+.3f} ({len(v)})' for k, v in sorted(cyc.items())))

def rate(F, n, key):
    a, b = F.get(n - 1), F.get(n)
    if not a or not b or not a.get('fp') or not b.get('fp'): return float('nan')
    return (b['fp'][key] - a['fp'][key]) * 60
def rvsg(c1='R/d05', c2='G/d05t5', st='normal'):
    P2 = {(sd, w): (p, h) for sd, w, p, h in pairs(c2, st)}
    for sd, w, p, h in pairs(c1, st):
        F = idx(p['f'])
        starts = []
        prev = 0
        for n in sorted(F):
            fp = F[n].get('fp') or {}
            if fp.get('n', 0) > prev:
                prev = fp['n']
                starts.append((F[n]['tS'], max(rate(F, n, 'le'), rate(F, n, 'lr')), fp['le']))
        s1 = p['s']
        q = P2.get((sd, w))
        g = ''
        if q:
            G = idx(q[0]['f'])
            waits = []; prevg = 0; last = 0; n_p = 0
            for n in sorted(G):
                fp = G[n].get('fp') or {}
                if fp.get('g') == 1: last = max(last, fp['gw'])
                elif last > 0: waits.append(last); last = 0
                n_p = max(n_p, fp.get('n', 0))
            g = f"| G: fell {q[0]['s']['fellAfterStand']} pumps {n_p} waits {[round(x, 2) for x in waits]}"
        tag = 'LOST' if fell(p) and not fell(h) else ('held fell' if fell(h) else 'lasted')
        print(f"s{sd} w{w:<2} {tag:9s} fell {s1['fellAfterStand']} {s1['cause']} | R pump starts (tS, max rise m/s): " + ' '.join(f'{t:.2f}:{r:+.2f}' for t, r, _ in starts) + ' ' + g)

def nose(cell='N/legs'):
    for st in ('normal', 'crouch72', 'compress'):
        a = defaultdict(list)
        for sd, w, p, h in pairs(cell, st):
            PB, HB = idx(p['b']), idx(h['b'])
            by = defaultdict(list)
            for x in p['f']:
                fp = x.get('fp') or {}
                if fp.get('on') == 1: by[fp['n']].append(x)
            for k, rows in by.items():
                if len(rows) < 30: continue
                T = rows[0]['fp']['T']
                ns = [round(x['tS'] * 60) for x in rows]
                if not all(n in PB and n in HB for n in ns): continue
                d = [pitch(PB[n]) - pitch(HB[n]) for n in ns]
                d0 = d[0]
                nf = [x['fp']['nf'] / BW for x in rows]
                sk = [PB[n]['sy'] - HB[n]['sy'] for n in ns]
                i_nf = max(range(len(nf)), key=lambda i: nf[i]); i_p = max(range(len(d)), key=lambda i: d[i] - d0); i_s = max(range(len(sk)), key=lambda i: sk[i])
                a['tau_nf'].append(rows[i_nf]['fp']['ck'] / T); a['tau_pitch'].append(rows[i_p]['fp']['ck'] / T); a['tau_sink'].append(rows[i_s]['fp']['ck'] / T)
                a['tau_bottom'].append(rows[min(range(len(rows)), key=lambda i: rows[i]['fp']['le'])]['fp']['ck'] / T)
                a['z5'].append(PB[ns[0]]['L5'][3]); a['z6'].append(PB[ns[0]]['L6'][3])
                # pitch change (pump - hold) over the down half and over the up half
                half = len(d) // 2
                a['dn'].append(max(d[:half]) - d0); a['up'].append(max(d[half:]) - d0)
                a['nf_dn'].append(sum(nf[:half]) / half); a['nf_up'].append(sum(nf[half:]) / (len(nf) - half))
        print(f"{cell} {st:9s} pumps {len(a['z5'])}: tau of feet max {med(a['tau_nf']):.2f}, hips' bottom {med(a['tau_bottom']):.2f}, nose-up max {med(a['tau_pitch']):.2f}, sink max {med(a['tau_sink']):.2f}; "
              f"feet mean down half {med(a['nf_dn']):.2f} BW, up half {med(a['nf_up']):.2f}; nose-up (pump - hold, from start) max in down half {med(a['dn']):+.1f}, up half {med(a['up']):+.1f} deg; feet board z {med(a['z5']):+.3f} / {med(a['z6']):+.3f} m")
if __name__ == '__main__':
    globals()[sys.argv[1]](*sys.argv[2:])
