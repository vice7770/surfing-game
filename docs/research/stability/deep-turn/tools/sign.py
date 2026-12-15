"""Round B, the sign (REGISTRATION.md §4): the 22 candidates read at the deck's 30 deg crossing (z) and 0.1 s later, on the
deep leans of T2 and C; the choice on seeds 1 to 5; the unchanged test on seeds 6 to 10.

usage: DT1=<round scratch> python3 -I sign.py choose <old|new> <lever.json> <chosen.json> [leans.jsonl]
       DT1=<round scratch> python3 -I sign.py test new <chosen.json> [leans.jsonl]      (seeds 6 to 10, nothing re-chosen)
`lever.json` is lever.py's (the hull's lever ceiling by speed band, seeds 1 to 5); `chosen.json` holds the chosen sign.
"""
import json, math, os, statistics as st, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
import episodes as ep

G = 9.81; BW = 73 * G; K_ANKLE = 800.0
SENSED = {1, 2, 3, 4, 5, 10, 11, 14, 16, 17, 18, 19, 21}
READS = {-1: 'z-0.2 s', 0: 'z', 1: 'z+0.1 s'}
NAMES = {1: 'lean rate, deg/s', 2: 'deck roll rate, deg/s', 3: 'speed through the water, m/s', 4: 'lean, deg', 5: 'lean less deck, deg',
         6: 'capture point across, m', 7: 'its speed term, m/s', 8: 'weight line point, m', 9: 'feet centre of pressure, m', 10: 'yaw rate, deg/s',
         11: 'lean less the turn\'s own lean, deg', 12: 'feet load, bw', 13: 'feet load rate, bw/s', 14: 'ankle rest, rad', 15: 'rest less rest*, rad',
         16: 'lean 0.25 s on, deg', 17: 'time to 70 deg, s', 18: 'forward run: bank 0.25 s ahead, deg', 19: 'forward run: roll 0.25 s ahead, deg',
         20: 'rider push, N m', 21: 'lean rate and speed', 22: 'capture point and speed'}


def ceiling_for(lever, v):
    for name, lo, hi in lever['bands']:
        if lo <= v < hi: return lever['lever'][name]['ceiling']
    return float('nan')


def features(e, k, sg, lever):
    """The candidates 1 to 20 at step k, toward the turn; None where a row is missing."""
    o = e['o']; f = e['f'].get(k); w = e['w'].get(k); p = e['p'].get(k); b = e['b'].get(k); r = o.get(k)
    if not (r and f and w and p) or k - 3 not in o or k + 3 not in o: return None
    lean = sg * r['bank']; deck = sg * r['roll']
    rate = sg * (o[k + 3]['bank'] - o[k - 3]['bank']) * 10
    drate = sg * (o[k + 3]['roll'] - o[k - 3]['roll']) * 10
    N = p['N'] / BW
    pa, pb = e['p'].get(k - 3), e['p'].get(k + 3)
    nrate = (pb['N'] - pa['N']) / BW * 10 if pa and pb else float('nan')
    yaw = sg * f['yaw']
    own = math.degrees(math.atan(f['vG'] * math.radians(yaw) / G))
    rest = sg * r['aRest']
    L = w['lLen']; ell = ceiling_for(lever, f['vW'])
    star = math.asin(min(1.0, ell / L)) - p['N'] * ell / K_ANKLE
    x = {1: rate, 2: drate, 3: f['vW'], 4: lean, 5: lean - deck, 6: sg * w['cA'], 7: sg * w['cSA'], 8: sg * w['cPA'], 9: sg * w['copX'], 10: yaw,
         11: lean - own, 12: N, 13: nrate, 14: rest, 15: rest - star, 16: lean + 0.25 * rate, 17: (70 - lean) / rate if rate > 0 else float('inf'),
         18: sg * b['kB'][3] if b and b.get('kAt') else float('nan'), 19: sg * b['kR'][3] if b and b.get('kAt') else float('nan'), 20: -sg * w['qRid']}
    return x


def leans(src, seeds, lever):
    out = []; shallow = []
    for name in ('T2', 'C'):
        R = load(src, name, seeds, kinds=('f', 'o', 'w', 'p', 'b'))
        for key, e in sorted(R.items()):
            cls, t = ep.fall_class(e); used = set()
            ks = sorted(e['o'])
            for d in ep.deep_leans(e):
                z, sg = d['z'], d['sg']
                if z is None: continue
                used.add((z, sg))
                a0 = features(e, z, sg, lever); a1 = features(e, z + 6, sg, lever); am = features(e, z - 12, sg, lever)
                ease = next((q for q in ks if q >= z and abs(e['f'][q]['st']) < 0.95), None)
                held = sg * e['f'][z]['st'] >= 0.95 and (ease is None or ease - z >= 18)
                out.append({'set': name, 'seed': key[1], 'script': key[2], 'wave': key[3], 'tz': round(z / 60, 3), 'sg': sg, 'out': d['out'], 'class': cls,
                            'fell': None if t is None else round(t, 3), 'stick': sg * e['f'][z]['st'], 'ease': None if ease is None else round((ease - z) / 60, 3),
                            'twin': list(ep.twin_key(e, z)), 'held': held, 'xm': am, 'x0': a0, 'x1': a1})
            spans = [(d['z'], d['up'] if d['up'] is not None else ep.end_step(e), d['sg']) for d in ep.deep_leans(e) if d['z'] is not None]
            for z, sg in ep.crossings(e):
                if (z, sg) in used: continue
                a0 = features(e, z, sg, lever); a1 = features(e, z + 6, sg, lever)
                # what kind of crossing: inside a deep lean's own span (a second pass of 30 deg); or its lean reaches 45 deg
                # before the deck is back under 30 (a lean the episode rule left out: within 0.4 s of the end, or within
                # 0.5 s of the last one); or shallow (the lean stays under 45 deg).
                o = e['o']; kind = 'shallow'
                if any(a_ < z <= b_ and g_ == sg for a_, b_, g_ in spans): kind = 'inside a deep lean'
                else:
                    for q in ks:
                        if q < z: continue
                        if sg * o[q]['roll'] < 30: break
                        if sg * o[q]['bank'] >= 45: kind = 'a lean of 45 deg left out by the rule'; break
                ease = next((q for q in ks if q >= z and abs(e['f'][q]['st']) < 0.95), None)
                shallow.append({'what': kind, 'held': sg * e['f'][z]['st'] >= 0.95 and (ease is None or ease - z >= 18), 'set': name, 'seed': key[1], 'script': key[2], 'wave': key[3], 'tz': round(z / 60, 3), 'sg': sg, 'class': cls,
                                'fell': None if t is None else round(t, 3), 'stick': sg * e['f'][z]['st'], 'twin': list(ep.twin_key(e, z)), 'x0': a0, 'x1': a1})
    return out, shallow


def val(row, cand, read):
    x = row['x0'] if read == 0 else row['x1'] if read == 1 else row.get('xm')
    if x is None: return None
    v = x.get(cand) if not isinstance(next(iter(x)), str) else x.get(str(cand))
    return v


def flagged(row, s):
    """s: {'cand', 'read', 'dir' ('ge' or 'le'), 'thr'} or a pair {'cand': 21|22, 'read', 'thr': [a, b]}."""
    if s['cand'] in (21, 22):
        a = val(row, 1 if s['cand'] == 21 else 6, s['read']); b = val(row, 3, s['read'])
        if a is None or b is None or a != a or b != b: return False
        return a >= s['thr'][0] and b >= s['thr'][1]
    v = val(row, s['cand'], s['read'])
    if v is None or v != v: return False
    return v >= s['thr'] if s['dir'] == 'ge' else v <= s['thr']


def score(rows, s):
    fell = [r for r in rows if r['out'] == 'fell']; back = [r for r in rows if r['out'] == 'back']
    c = sum(flagged(r, s) for r in fell); w = sum(flagged(r, s) for r in back)
    return c, len(fell), w, len(back), (c / len(fell) if fell else 0) - (w / len(back) if back else 0)


def mids(vals):
    v = sorted(set(x for x in vals if x is not None and x == x and abs(x) != float('inf')))
    return [(a + b) / 2 for a, b in zip(v, v[1:])]


def scan(rows, reads=(0, 1)):
    res = []
    for read in reads:
        for cand in range(1, 21):
            for thr in mids([val(r, cand, read) for r in rows]):
                for d in ('ge', 'le'):
                    s = {'cand': cand, 'read': read, 'dir': d, 'thr': thr}
                    c, nf, w, nb, J = score(rows, s); res.append((J, s, c, nf, w, nb))
        for cand, first in ((21, 1), (22, 6)):
            A = mids([val(r, first, read) for r in rows]); B = mids([val(r, 3, read) for r in rows])
            for a in A:
                for b in B:
                    s = {'cand': cand, 'read': read, 'dir': 'ge', 'thr': [a, b]}
                    c, nf, w, nb, J = score(rows, s); res.append((J, s, c, nf, w, nb))
    return res


def rank(res):
    # ties: a single candidate before a pair, then fewer wrong flags, then the earlier read
    return sorted(res, key=lambda r: (-round(r[0], 9), r[1]['cand'] in (21, 22), r[4], r[1]['read']))


def show(s):
    t = s['thr']; nm = NAMES[s['cand']]
    if s['cand'] in (21, 22): return f"#{s['cand']} {nm}: first at {t[0]:.4g} or more and speed at {t[1]:.4g} or more, read at {READS[s['read']]}"
    return f"#{s['cand']} {nm} {'at or above' if s['dir'] == 'ge' else 'at or under'} {t:.4g}, read at {READS[s['read']]}"


def once(rows):
    """Each twin pair once: the pairs with one outcome keep one lean; a split pair is taken out and returned apart."""
    by = collections.defaultdict(list)
    for r in rows: by[tuple(r['twin'])].append(r)
    keep = []; split = []
    for g in by.values():
        if len({r['out'] for r in g}) > 1: split.append(g)
        else: keep.append(g[0])
    return keep, split


def report(rows, shallow, s, label):
    c, nf, w, nb, J = score(rows, s)
    print(f'{label}: flags {c} of {nf} that fell first, {w} of {nb} that came back (J {J:+.3f})')
    keep, split = once(rows); c2, nf2, w2, nb2, J2 = score(keep, s)
    print(f'   each twin pair once: {c2} of {nf2}, {w2} of {nb2} (J {J2:+.3f}); split pairs {len(split)} (flagged in {sum(flagged(g[0], s) for g in split)})')
    cl = [r for r in rows if r['set'] == 'C']; c3, nf3, w3, nb3, J3 = score(cl, s)
    print(f'   the climbs alone: {c3} of {nf3}, {w3} of {nb3} (J {J3:+.3f})')
    ns = [r for r in rows if not (r['out'] == 'fell' and r['class'] == 'stall')]; c4, nf4, w4, nb4, J4 = score(ns, s)
    print(f'   without the stall-class leans that fell first: {c4} of {nf4}, {w4} of {nb4} (J {J4:+.3f})')
    for what in ('shallow', 'a lean of 45 deg left out by the rule', 'inside a deep lean'):
        sh = [r for r in shallow if r['what'] == what and r['x0'] is not None]; fs = [r for r in sh if flagged(r, s)]
        print(f'   other crossings, {what}: {len(fs)} of {len(sh)} flagged' + (f'; the flagged by the ride\'s class: {dict(collections.Counter(r["class"] for r in fs))}' if fs else ''))
    return c, nf, w, nb, J


mode = sys.argv[1]
if mode == 'choose':
    src, lever_path, chosen_path = sys.argv[2], sys.argv[3], sys.argv[4]
    lever = json.load(open(lever_path)); rows, shallow = leans(src, (1, 2, 3, 4, 5), lever)
    if len(sys.argv) > 5:
        with open(sys.argv[5], 'w') as fh:
            for r in rows: fh.write(json.dumps({**r, 'kind': 'lean'}) + '\n')
            for r in shallow: fh.write(json.dumps({**r, 'kind': 'shallow'}) + '\n')
    nf = sum(r['out'] == 'fell' for r in rows); nb = sum(r['out'] == 'back' for r in rows)
    keep, split = once(rows)
    print(f'seeds 1 to 5: {len(rows)} deep leans, {nf} fell first, {nb} came back; twin pairs with one outcome {sum(1 for r in keep) }, leans after counting each pair once {len(keep)}; split pairs {len(split)}; shallow crossings {len(shallow)}')
    for g in split: print('   split pair:', [(r['set'], r['seed'], r['script'], r['wave'], r['out'], 'stick eased after', r['ease']) for r in g])
    res = rank(scan(rows))
    print('\nthe best five of all 22:')
    for J, s, c, nf_, w, nb_ in res[:5]: print(f'   J {J:+.3f}  {c}/{nf_} caught, {w}/{nb_} wrongly flagged  {show(s)}')
    sens = [r for r in res if r[1]['cand'] in SENSED]
    print('\nthe best five the balance can sense:')
    for J, s, c, nf_, w, nb_ in sens[:5]: print(f'   J {J:+.3f}  {c}/{nf_} caught, {w}/{nb_} wrongly flagged  {show(s)}')
    print('\nthe best of each candidate (either read, either direction):')
    for cand in range(1, 23):
        b = next(r for r in res if r[1]['cand'] == cand)
        print(f'   J {b[0]:+.3f}  {b[2]}/{b[3]}, {b[4]}/{b[5]}  {show(b[1])}{"" if cand in SENSED else "   [not sensed]"}')
    chosen = sens[0][1]
    print('\nTHE CHOSEN SIGN:', show(chosen))
    report(rows, shallow, chosen, 'seeds 1 to 5')
    brief = next(r for r in res if r[1]['cand'] == 1 and r[1]['read'] == 0 and r[1]['dir'] == 'ge')
    print('\nthe brief\'s first candidate at its best threshold:', show(brief[1]))
    report(rows, shallow, brief[1], 'seeds 1 to 5')
    # Amendment A2: the leans whose stick is still held 0.3 s after z, the same candidates read at z - 0.2 s, z and z + 0.1 s.
    held = [r for r in rows if r['held']]; hs = [r for r in shallow if r['held']]
    print(f'\n\nA2, the stick still held 0.3 s after z: {len(held)} deep leans, {sum(r["out"] == "fell" for r in held)} fell first, {sum(r["out"] == "back" for r in held)} came back')
    resh = rank(scan(held, (-1, 0, 1)))
    print('the best five of all 22:')
    for J, s_, c, nf_, w, nb_ in resh[:5]: print(f'   J {J:+.3f}  {c}/{nf_} caught, {w}/{nb_} wrongly flagged  {show(s_)}')
    sensh = [r for r in resh if r[1]['cand'] in SENSED]
    print('the best five the balance can sense:')
    for J, s_, c, nf_, w, nb_ in sensh[:5]: print(f'   J {J:+.3f}  {c}/{nf_} caught, {w}/{nb_} wrongly flagged  {show(s_)}')
    print('the best of each candidate at each read:')
    for cand in range(1, 23):
        line = f'   #{cand:<2d} {NAMES[cand]:38s}'
        for rd in (-1, 0, 1):
            b = next((r for r in resh if r[1]['cand'] == cand and r[1]['read'] == rd), None)
            line += f'  {READS[rd]}: J {b[0]:+.2f} ({b[2]}/{b[3]}, {b[4]}/{b[5]})' if b else ''
        print(line + ('' if cand in SENSED else '   [not sensed]'))
    chosen_h = sensh[0][1]
    print('\nA2, THE CHOSEN SIGN ON THE HELD LEANS:', show(chosen_h))
    report(held, hs, chosen_h, 'seeds 1 to 5, held')
    print('   and on all the deep leans:'); report(rows, shallow, chosen_h, 'seeds 1 to 5, all')
    json.dump({'chosen': chosen, 'J': sens[0][0], 'lever': lever, 'brief': brief[1], 'best_all': res[0][1], 'held': chosen_h, 'J_held': sensh[0][0]}, open(chosen_path, 'w'), indent=1)
elif mode == 'test':
    src, chosen_path = sys.argv[2], sys.argv[3]
    ch = json.load(open(chosen_path)); lever = ch['lever']
    rows, shallow = leans(src, (6, 7, 8, 9, 10), lever)
    if len(sys.argv) > 4:
        with open(sys.argv[4], 'w') as fh:
            for r in rows: fh.write(json.dumps({**r, 'kind': 'lean'}) + '\n')
            for r in shallow: fh.write(json.dumps({**r, 'kind': 'shallow'}) + '\n')
    print(f'seeds 6 to 10: {len(rows)} deep leans, {sum(r["out"] == "fell" for r in rows)} fell first, {sum(r["out"] == "back" for r in rows)} came back; shallow crossings {len(shallow)}')
    print('THE CHOSEN SIGN, unchanged:', show(ch['chosen']))
    c, nf, w, nb, J = report(rows, shallow, ch['chosen'], 'seeds 6 to 10')
    print(f'   J on seeds 1 to 5 was {ch["J"]:+.3f}; it {"HOLDS" if J >= ch["J"] - 0.20 else "DOES NOT HOLD"} (the line: no more than 0.20 under)')
    print('\nbeside it, also unchanged: the brief\'s first candidate:', show(ch['brief']))
    report(rows, shallow, ch['brief'], 'seeds 6 to 10')
    print('\nand the best of all 22 on seeds 1 to 5:', show(ch['best_all']))
    report(rows, shallow, ch['best_all'], 'seeds 6 to 10')
    if 'held' in ch:
        held = [r for r in rows if r['held']]; hs = [r for r in shallow if r['held']]
        print(f'\n\nA2, the stick still held 0.3 s after z: {len(held)} deep leans, {sum(r["out"] == "fell" for r in held)} fell first, {sum(r["out"] == "back" for r in held)} came back')
        print('A2, THE CHOSEN SIGN ON THE HELD LEANS, unchanged:', show(ch['held']))
        c, nf, w, nb, J = report(held, hs, ch['held'], 'seeds 6 to 10, held')
        print(f'   J on seeds 1 to 5 was {ch["J_held"]:+.3f}; it {"HOLDS" if J >= ch["J_held"] - 0.20 else "DOES NOT HOLD"} (the line: no more than 0.20 under)')
        print('   and on all the deep leans:'); report(rows, shallow, ch['held'], 'seeds 6 to 10, all')
