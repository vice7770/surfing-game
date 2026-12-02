"""Coordinator's own reading of 3.8i part 1 (independent of the builder's tools). Canyon Big seeds 1-3, his address with the
braced legs; 3.8h's 2 s bench (the release REL at tS 3.0). Each arm against 3.8h's bl.
1. Controls: id (the knobs at identity) against bl, every f/o/w row on bl's fields; each arm's f/o/w rows before the release
   (tS < 3.0) against bl's, keyed by kind, wave, script and frame; the labels.
2. Per arm: balance falls after the release by stance (turn scripts up at REL); C-slow / X-slow = bl's slow-end Compress /
   Crouch rides (below vS 4 after REL, then a balance fall) that still fall by balance after REL, plus the arm's own new
   ones; the median |bank| at the arm's first standing frame below vS 4 after REL (Compress / Crouch); vS at REL+0.5 and the
   run-on (H at REL+0.5 less H at REL), paired with bl, medians (Compress / Crouch)."""
import json, collections, statistics as st, sys
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
BL = f'{R}/38h/runs/bl'; ARMS = ['id', 'idc', 'pace2', 'pace4', 'twhold', 'twdrop', 'twref', 'centre', 'hollow']
wrap = lambda d: (d + 180) % 360 - 180
med = lambda xs: st.median(xs) if xs else float('nan')
up = lambda r, t: r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
turn = lambda k: k.split(':')[3] in ('none', 'compress', 'crouch') and k.split(':')[4] in ('left', 'right')
stance = lambda k: k.split(':')[3]
side = lambda k: 1 if k.endswith(':left') else -1
REL = 3.0
def rows(d):
    out = {}
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"'):
                x = json.loads(l)
                out.setdefault((s, x['kind'], x.get('rid'), x['wave'], x['script']), []).append(x)
    return out
def labels(d): return {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
def orows(rw):
    O = collections.defaultdict(list)
    for (s, kind, rid, wave, script), xs in rw.items():
        if kind == 'o' and rid is None: O[f'big:s{s}:w{wave}:{script}'] = sorted(xs, key=lambda x: x['tS'])
    return O
def at(rs, t):
    if not rs: return None
    r = min(rs, key=lambda x: abs(x['tS'] - t)); return r if abs(r['tS'] - t) < 0.009 else None
def H(rs, k, t):
    a, b = at(rs, 1.0), at(rs, t); return side(k) * wrap(b['hdg'] - a['hdg']) if a and b else None
RB = rows(BL); LB = labels(BL); OB = orows(RB)
def slow_set(L, O):
    out = set()
    for k, rs in O.items():
        r = L.get(k)
        if not r or not turn(k) or not up(r, REL): continue
        e = next((x for x in rs if x['tS'] > REL + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4), None)
        if e and bal(r) and r['fellAt'] > e['tS']: out.add(k)
    return out
SB = slow_set(LB, OB)
print(f'bl: slow-end set {len(SB)}: Compress {sum(1 for k in SB if stance(k) == "compress")}, Crouch {sum(1 for k in SB if stance(k) == "crouch")}, tall {sum(1 for k in SB if stance(k) == "none")}')
for arm in ARMS:
    d = f'{R}/38i/runs/{arm}'; RA = rows(d); LA = labels(d); OA = orows(RA)
    # controls
    tot = eq = 0; pre_tot = pre_eq = 0
    for key, ys in RB.items():
        xs = RA.get(key, [])
        for i, y in enumerate(ys):
            x = xs[i] if i < len(xs) else None
            same = x is not None and all(f in x and x[f] == y[f] for f in y)
            tot += 1; eq += same
            if y['tS'] < REL - 1e-9: pre_tot += 1; pre_eq += same
    lab_eq = sum(1 for k in LB if k in LA and LA[k] == LB[k])
    # part 1
    falls = {s: sum(1 for k in LA if turn(k) and stance(k) == s and up(LA[k], REL) and bal(LA[k])) for s in ('compress', 'crouch', 'none')}
    SA = slow_set(LA, OA)
    def slow(stc):
        still = sum(1 for k in SB if stance(k) == stc and k in LA and bal(LA[k]) and LA[k]['fellAt'] > REL)
        new = sum(1 for k in SA if stance(k) == stc and k not in SB)
        return still + new
    def entry(stc):
        vals = []
        for k, rs in OA.items():
            r = LA.get(k)
            if not r or stance(k) != stc or not turn(k) or not up(r, REL): continue
            e = next((x for x in rs if x['tS'] > REL + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4), None)
            if e: vals.append(abs(e['bank']))
        return med(vals)
    def paired(stc):
        dv, dr = [], []
        for k in LB:
            if not (turn(k) and stance(k) == stc and k in LA and up(LB[k], REL + 0.5) and up(LA[k], REL + 0.5)): continue
            a, b = at(OB.get(k), REL + 0.5), at(OA.get(k), REL + 0.5)
            if a and b: dv.append(b['vS'] - a['vS'])
            ha0, ha5, hb0, hb5 = H(OA.get(k), k, REL), H(OA.get(k), k, REL + 0.5), H(OB.get(k), k, REL), H(OB.get(k), k, REL + 0.5)
            if None not in (ha0, ha5, hb0, hb5): dr.append((ha5 - ha0) - (hb5 - hb0))
        return med(dv), med(dr)
    vc, rc = paired('compress'); vx, rx = paired('crouch')
    print(f'{arm:7s} rows {eq}/{tot}, before REL {pre_eq}/{pre_tot}, labels {lab_eq}/{len(LB)} | falls C/X/tall {falls["compress"]}/{falls["crouch"]}/{falls["none"]} | C-slow {slow("compress")} X-slow {slow("crouch")} | entry lean C/X {entry("compress"):.1f}/{entry("crouch"):.1f} | vS C/X {vc:+.2f}/{vx:+.2f} | run-on C/X {rc:+.1f}/{rx:+.1f}')
