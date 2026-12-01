"""Coordinator's own reader of 3.8d's chain (README 1.3), from the rows, independent of the builder's mech.py.
Per ride (Big seeds 1-3, the 36 full-stick turns of a stance), signed toward the steer (g = +1 'left', -1 'right'):
window medians over all of the window's rows (o, w and f merged on wave, script, tS) of: the lean sent to the balance
(the o row's mS when the arm's switch is on, else the stick's lean asked 'ask'), e = atan(cPA/cH) (deg), cPA (m), the
feet's load lL (N), M = -g*qRid (N m), the rail (deg) and the heading since tS 1.0 (deg). A ride counts in a window when
its label says it is up through the window's end (stood, not fallen or cut by then). Then the median over the pairs of
(arm - braced), and in brackets the arm's own median and braced's tall's median over the same pairs (tall up too)."""
import json, sys, math, statistics as st
D = 180 / math.pi
wrap = lambda d: (d + 180) % 360 - 180
up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not (r['cut'] and r.get('cutAt') is not None and r['cutAt'] <= t)
WINS = [(1.25, 1.5), (1.5, 1.75), (1.75, 2.0), (2.0, 2.25), (2.25, 2.5), (2.5, 2.75)]
def load(d, stances):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    R = {}
    for s in (1, 2, 3):
        O, W = {}, {}
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in stances or p[1] not in ('left', 'right'): continue
            (O if x['kind'] == 'o' else W)[(x['wave'], x['script'], round(x['tS'], 4))] = x
        for k, o in O.items():
            if k in W:
                m = dict(o); w = W[k]; m.update({'cPA': w['cPA'], 'cH': w['cH'], 'lL': w['lL'], 'qRid': w['qRid']})
                R.setdefault(f'big:s{s}:w{k[0]}:{k[1]}', []).append(m)
    for k in R: R[k].sort(key=lambda m: m['tS'])
    return L, R
def vals(m, g, h0):
    sent = m['mS'] if 'mS' in m and m.get('mK') is not None and (m['mS'] != 0 or m['ask'] == 0) else m['ask']
    return {'sent': g * sent, 'e': math.atan2(g * m['cPA'], m['cH']) * D, 'cPA': g * m['cPA'], 'lL': m['lL'],
            'M': -g * m['qRid'], 'rail': g * m['rail'], 'H': g * wrap(m['hdg'] - h0)}
def per(L, R, rid, wi):
    if rid not in L or rid not in R: return None
    a, b = WINS[wi]
    if not up(L[rid], b): return None
    fr = R[rid]; g = 1 if rid.endswith(':left') else -1
    h0 = next((m['hdg'] for m in fr if abs(m['tS'] - 1.0) < 0.009), None)
    if h0 is None: return None
    win = [vals(m, g, h0) for m in fr if a <= m['tS'] < b]
    return {n: st.median(v[n] for v in win) for n in win[0]} if win else None
arm, ref, stance = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'compress'
LA, RA = load(arm, (stance,)); LB, RB = load(ref, (stance, 'none'))
ids = sorted(k for k in LA if k.split(':')[3] == stance and k.split(':')[4] in ('left', 'right'))
print(f'# {arm.rsplit("/",1)[-1]} - {ref.rsplit("/",1)[-1]}, {stance}: median of pairs (arm own; braced tall)')
for n in ('sent', 'e', 'cPA', 'lL', 'M', 'rail', 'H'):
    cells = []
    for wi in range(len(WINS)):
        d, own, tall = [], [], []
        for k in ids:
            a, b = per(LA, RA, k, wi), per(LB, RB, k, wi)
            if a and b:
                d.append(a[n] - b[n]); own.append(a[n])
                t = per(LB, RB, k.replace(f':{stance}:', ':none:'), wi)
                if t: tall.append(t[n])
        f = (lambda v: f'{v:+.3f}') if n == 'cPA' else (lambda v: f'{v:+.1f}')
        cells.append(f'{f(st.median(d))} ({f(st.median(own))}; {f(st.median(tall)) if tall else "-"}) n{len(d)}' if d else '-')
    print(f'{n:5s}', ' | '.join(cells))
