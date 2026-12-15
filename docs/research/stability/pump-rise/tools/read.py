"""The lines R1 to R4 of REGISTRATION.md, with the movement score's own measures.
usage: python3 -I tools/read.py <folder of run.py> [--saved <the first score's folder>] [--svg <file>]"""
import argparse
import importlib.util
import json
import os
import statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('crouch', f'{HERE}/../../move-score/tools/crouch.py')
K = importlib.util.module_from_spec(spec)
spec.loader.exec_module(K)
S, NEVER, P = K.S, K.NEVER, K.P
GO2, PRESS2, END = 1.0 + P, 1.6 + P, 1.0 + 2 * P + S.AFTER
PUMPS = [('pumpcrouch', K.MID), ('pump', K.CROUCH / 2), ('pumpcrouch50', K.MID), ('pump50', K.CROUCH / 2)]
WORD = dict(pumpcrouch='L2 held', pump='R2 alone', pumpcrouch50='L2 held, along the wave', pump50='R2 alone, along the wave')


def made(folder):
    _, rides, _ = S.load(folder)
    return {k: S.Ride(v['rows'], v['end']) for k, v in rides.items() if 'end' in v and v['rows']}


def read(rides, move, line):
    got = {}
    for (m, seed, w), ride in sorted(rides.items()):
        if m != move or (ride.fell is not None and ride.fell <= 1.0) or not ride.span(1.0, 1.1):
            continue
        o = K.pump(ride, line)
        after = [r for r in ride.span(GO2, GO2 + 0.5) if r['t'] <= GO2 + 0.5]
        o.update(res=min(r['res'] for r in ride.span(1.0, END) if r.get('res') is not None), fell=ride.why() if ride.fall(END) else None,
                 speed=ride.at(1.0 + 2 * P, 'vW'), press=ride.at(PRESS2, 'dp'), lv=max((r['lv'] for r in after), default=None), lf=min((r['lf'] for r in after), default=None))
        got[(seed, w)] = o
    return got


def n2(v):
    return 'never' if v == NEVER else '-' if v is None else f'{v:.2f}'


def rows(path, moves=None):
    out = {}
    for line in open(path):
        d = json.loads(line)
        if d['k'] in ('m', 'ride') and (moves is None or d['m'] in moves):
            out[(d['k'], d['m'], d['w'], d.get('t'))] = d
    return out


def equal(a, b, drop=()):
    """How many of a's rows b has the same, field by field (less the fields in `drop`), and how many there are on each side."""
    cut = lambda d: {k: v for k, v in d.items() if k not in drop}
    return sum(1 for k, d in a.items() if k in b and cut(d) == cut(b[k])), len(a), len(b)


def picture(C, R, path):
    ink, soft, grid, today, new = '#191919', '#666666', '#e4e4e4', '#257de0', '#f47230'
    X0, PW, Y0, PH = 130, 700, 92, 250
    X = lambda t: X0 + PW * (t - 0.8) / 2.6
    Y = lambda v: Y0 + PH * v / 0.42
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 870 400" font-family="system-ui, -apple-system, Helvetica, Arial, sans-serif" font-size="13" fill="{soft}">',
         f'<rect width="100%" height="100%" fill="#ffffff"/><text x="{X0}" y="28" font-size="17" font-weight="600" fill="{ink}">How far the legs are folded through both pumps, L2 held</text>',
         f'<path d="M{X0} 52h24" stroke="{today}" stroke-width="2.5"/><text x="{X0 + 30}" y="56">Today</text>',
         f'<path d="M{X0 + 110} 52h24" stroke="{new}" stroke-width="2.5"/><text x="{X0 + 140}" y="56">Letting go of R2 ends the push (dipEnd=release)</text>']
    for v, word in ((0, 'standing'), (K.CROUCH, 'Crouch'), (K.COMPRESS, 'Compress'), (0.375, 'the push')):
        s.append(f'<path d="M{X0} {Y(v):.1f}h{PW}" stroke="{grid}"/><text x="{X0 - 8}" y="{Y(v) + 4:.1f}" text-anchor="end">{word}</text>')
    for t, word in ((1.0, 'R2 off'), (1.6, 'R2 on'), (GO2, 'R2 off'), (PRESS2, 'R2 on')):
        s.append(f'<path d="M{X(t):.1f} {Y0}v{PH}" stroke="{soft}" stroke-dasharray="2 3"/><text x="{X(t) + 4:.1f}" y="{Y0 + 16}" font-size="11">{word}</text>')
    n = 0
    for rides, colour in ((C, today), (R, new)):
        up = [r for (m, _, _), r in rides.items() if m == 'pumpcrouch' and not (r.fell is not None and r.fell <= 1.0)]
        n = len(up)
        pts = [f'{X(i / 60):.1f},{Y(st.median(z for z in (r.at(i / 60, "dp") for r in up) if z is not None)):.1f}' for i in range(48, 205)]
        s.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{colour}" stroke-width="2.5" stroke-linejoin="round"/>')
    for t in (1, 1.5, 2, 2.5, 3):
        s.append(f'<text x="{X(t):.1f}" y="{Y0 + PH + 20}" text-anchor="middle">{t:g} s</text>')
    s.append(f'<text x="{X0}" y="{Y0 + PH + 44}" font-size="12">Seconds after the stand. The middle of the rides still up, of {n}, from the usual stand, Big on the Canyon.</text></svg>')
    open(path, 'w').write('\n'.join(s))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('folder')
    p.add_argument('--saved')
    p.add_argument('--svg')
    a = p.parse_args()
    C, R = made(f'{a.folder}/C'), made(f'{a.folder}/R')
    med = S.med
    lines, said = {}, lambda ok: 'pass' if ok else 'MISS'
    print('today, then with the switch; first pump / second pump; medians\n')
    for move, line in PUMPS:
        c, r = read(C, move, line), read(R, move, line)
        both = lambda o: [sum(v['both'][i] for v in o.values()) for i in (0, 1)]
        m = lambda o, k, i=None: med([v[k] if i is None else v[k][i] for v in o.values()])
        falls = [sum(1 for v in o.values() if v['fell']) for o in (c, r)]
        print(f'## {WORD[move]} ({move}): {len(c)} and {len(r)} rides')
        for k, w in (('rise', 'R2 let go to risen, s'), ('high', 'least fold at the top, m'), ('fold', 'R2 pressed to folded, s'), ('deep', 'deepest fold, m'), ('first_up', 'stick to the wave, to turning, s'), ('first_down', 'stick to the beach, to turning, s'), ('quick', 'the quicker turn back started, share')):
            f = (lambda v: f'{v:.3f}' if v not in (None, NEVER) else n2(v))
            if k == 'quick':
                print(f'{w}: ' + ' | '.join(' / '.join(str(sum(v[k][i] for v in o.values())) for i in (0, 1)) for o in (c, r)))
            else:
                print(f'{w}: ' + ' | '.join(' / '.join(f(m(o, k, i)) for i in (0, 1)) for o in (c, r)))
        print(f'both stances reached: {both(c)} | {both(r)}')
        print(f'falls: {falls[0]} {S.tally([dict(why=v["fell"]) for v in c.values()])} | {falls[1]} {S.tally([dict(why=v["fell"]) for v in r.values()])}')
        print('only today: ' + str([k for k in c if c[k]['fell'] and not r[k]['fell']]) + ', only with the switch: ' + str([k for k in r if r[k]['fell'] and not c[k]['fell']]))
        print(f'lowest reserve: {m(c, "res"):.4f} | {m(r, "res"):.4f}')
        for k, w, f in (('lv', 'fastest rise in 0.5 s after the 2nd let-go, m/s (median; most)', max), ('lf', 'least force on the feet there, of the weight (median; least)', min)):
            print(f'{w}: ' + ' | '.join(f'{m(o, k):.2f}; {f(v[k] for v in o.values() if v[k] is not None):.2f}' for o in (c, r)))
        print('feet under a quarter of the weight there, rides: ' + ' | '.join(str(sum(1 for v in o.values() if v['lf'] is not None and v['lf'] < 0.25)) for o in (c, r)))
        print('fold as the second press comes, m: ' + ' | '.join(n2(m(o, 'press')) for o in (c, r)))
        print('speed after both pumps, km/h (rides up): ' + ' | '.join(f"{3.6 * (m(o, 'speed') or 0):.1f} ({sum(1 for v in o.values() if v['speed'] is not None)})" for o in (c, r)) + '\n')
        if '50' not in move:
            goal = 0.21 if move == 'pumpcrouch' else 0.06
            v = m(r, 'rise', 1)
            lines[f'R1 rise, {WORD[move]}'] = (v <= 0.40 + 1e-6, f'{n2(v)} s, at most 0.40 (today {n2(m(c, "rise", 1))})')
            v = m(r, 'high', 1)
            lines[f'R1 least fold, {WORD[move]}'] = (v <= goal, f'{v:.3f} m, at most {goal} (today {m(c, "high", 1):.3f})')
            if move == 'pumpcrouch':
                lines['R1 both stances, L2 held'] = (both(r)[1] >= 2 * len(r) / 3, f'{both(r)[1]} of {len(r)}, at least two thirds (today {both(c)[1]})')
            for i in (0, 1):
                x, y = m(c, 'first_down', i), m(r, 'first_down', i)
                lines[f'R2 turn back, {WORD[move]}, pump {i + 1}'] = (y <= x + 0.03, f'{n2(y)} s against {n2(x)}')
            x, y = m(c, 'res'), m(r, 'res')
            lines[f'R3 reserve, {WORD[move]}'] = (round(y, 2) >= round(x, 2), f'{y:.4f} against {x:.4f}')
        lines[f'R3 falls, {WORD[move]}'] = (falls[1] <= falls[0] + 1, f'{falls[1]} against {falls[0]} of {len(c)}')
    seeds = sorted(f for f in os.listdir(f'{a.folder}/C') if f.endswith('.jsonl'))
    same = total = 0
    for f in seeds:
        x, y = (rows(f'{a.folder}/{v}/{f}', [q for q, _ in PUMPS]) for v in 'CR')
        early = lambda o: {k: v for k, v in o.items() if k[0] == 'm' and k[3] < GO2 - 1e-3}
        s, n, n2_ = equal(early(x), early(y))
        same, total = same + s, total + max(n, n2_)
    lines['R4 pumps before the first release under a push'] = (same == total, f'{same} of {total} rows equal')
    if a.saved:
        same = total = 0
        for f in seeds:
            s, n, m_ = equal(rows(f'{a.saved}/C/{f}'), rows(f'{a.folder}/C/{f}'), ('lv', 'lf'))
            same, total = same + s, total + max(n, m_)
        lines['R4 switch off, against the first score'] = (same == total, f'{same} of {total} rows equal')
        others = f'{a.folder}/others/R/s1.jsonl'
        done = lambda f: os.path.exists(f) and open(f).read().rstrip().splitlines()[-1].startswith('{"k":"done"')
        if not (done(others) and done(f'{a.saved}/A/s1.jsonl')):
            print('R4, the moves that hold R2 with the switch on: not run, or no saved rows to hold them against')
        else:
            names = ['straight', 'sides', 'bottom', 'recover', 'top', 'snap']
            s, n, m_ = equal(rows(f'{a.saved}/A/s1.jsonl', names), rows(others, names), ('lv', 'lf'))
            lines['R4 switch on, the moves that hold R2'] = (s == n == m_ > 0, f'{s} of {max(n, m_)} rows equal')
            for q in ('legs', 'legs50', 'ride'):
                s, n, m_ = equal(rows(f'{a.saved}/A/s1.jsonl', [q]), rows(others, [q]), ('lv', 'lf'))
                print(f'beside R4: {q}, {s} of {n} rows equal')
    print('\n## The lines')
    for k, (ok, text) in lines.items():
        print(f'{said(ok)}  {k}: {text}')
    if a.svg:
        picture(C, R, a.svg)


main()
