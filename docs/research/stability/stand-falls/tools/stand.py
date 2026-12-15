"""3.9x phase 1: one record per stand, by REGISTRATION.md §A and §C. Reads the raw rows only.

Usage: python3 -I stand.py <runs/on dir> <out json> [seeds, default 1-20]
Each record: seed, wave, script, the stand, the fall, the values at tS 0/0.25/0.5/1.0, the balance, the twin and the
class at 3.0, 3.6 and 4.2 m/s, and the subclass marks. Times: a step is 1/60 s; rows keyed by round(60 tS).
"""
import json, math, sys

SCRIPTS = ('hisway', 'none:straight', 'compress:straight')
HALF = 1 / 120
DEG = 180 / math.pi


def load(path):
    steps, summ, stand, tx = {}, {}, {}, {}
    with open(path) as fh:
        for line in fh:
            d = json.loads(line)
            k = d['kind']
            if k == 'summary':
                summ[(d['wave'], d['script'])] = d
            elif k == 'stand':
                stand[(d['wave'], d['script'])] = d
            elif k == 'tx':
                tx.setdefault(d['wave'], []).append(d)
            elif k in ('f', 'o', 'b', 'p', 'w', 'sx') and d.get('script') in SCRIPTS:
                st = steps.setdefault((d['wave'], d['script']), {}).setdefault(round(d['tS'] * 60), {'tS': d['tS']})
                for key, v in d.items():
                    if key not in ('kind', 'script', 'wave', 'tS'):
                        st[f'{k}.{key}'] = v
    return steps, summ, stand, tx


def at(steps, x, field):
    s = steps.get(round(x * 60))
    if s is None or abs(s['tS'] - x) > HALF + 1e-9:
        return None
    return s.get(field)


def twin_at(rows, t):
    best = min(rows, key=lambda d: abs(d['t'] - t), default=None)
    return best if best is not None and abs(best['t'] - t) <= HALF + 1e-9 else None


def klass(rows, t0, thr):
    a, e = twin_at(rows, t0), twin_at(rows, t0 + 0.7)
    if a is None or e is None:
        return 'X'
    if e['vW'] < thr:
        return 'W'
    window = [d for d in rows if t0 - HALF - 1e-9 <= d['t'] <= t0 + 0.7 + HALF + 1e-9]
    return 'B' if all(d['vW'] >= thr for d in window) else 'D'


def first_held(order, pred):
    """The first tS from which pred holds on every later step (to the end of `order`), or None."""
    t = None
    for s in order:
        if pred(s):
            if t is None:
                t = s['tS']
        else:
            t = None
    return t


def record(seed, wave, script, steps, summ, stand, tx):
    sm = summ[(wave, script)]
    sr = stand[(wave, script)]
    fall = sm['fellAfterStand']
    rec = {'seed': seed, 'wave': wave, 'script': script, 't0': sr['t'], 'sea': sr['sea'], 'refusal': sr['refusal'], 'fall': fall,
           'cause': sm['cause'], 'early': fall is not None and fall < 2.0}
    order = [steps[n] for n in sorted(steps)]
    att = [s for s in order if s.get('f.at') == 1 and s.get('f.ph') == 'standing']
    for x in (0, 0.25, 0.5, 1.0):
        sl = at(steps, x, 'b.sl')
        rec[f'@{x}'] = {
            'vW': at(steps, x, 'f.vW'), 'aoc': at(steps, x, 'b.aoc'), 'fv': at(steps, x, 'b.fv'), 'ff': at(steps, x, 'b.ff'),
            'slope': math.degrees(math.atan(math.hypot(*sl))) if sl and None not in sl else None,
            'pitch': at(steps, x, 'p.pit'), 'rail': at(steps, x, 'o.rail'), 'tail': at(steps, x, 'sx.tail'), 'nose': at(steps, x, 'sx.nose'),
            'sc': at(steps, x, 'f.sc'), 'tr': at(steps, x, 'f.tr'), 'kSp': at(steps, x, 'b.kSp'),
        }
    s0 = steps.get(0, {})
    rec['cue'] = s0.get('sx.cue'); rec['pop'] = s0.get('sx.pop')
    rec['cueToStand'] = None if rec['cue'] is None else sr['t'] - rec['cue']
    rec['popToStand'] = None if rec['pop'] is None else sr['t'] - rec['pop']
    rec['dur'] = s0.get('sx.dur'); rec['lp'] = s0.get('sx.lp'); rec['fs'] = s0.get('sx.fs')
    end = min(2.0, fall) if fall is not None else 2.0
    win = [s for s in att if s['tS'] <= end + 1e-9]
    if win:
        lo = min(win, key=lambda s: s.get('f.res', 9))
        rec['resMin'], rec['resMinAt'], rec['resMinLim'] = lo.get('f.res'), lo['tS'], lo.get('f.lim')
    # 3.5v's sign: max |aRaw| per window, only steps before the fall.
    fcut = fall if fall is not None else 99
    wins = []
    for a, b in ((0.1, 0.2), (0.2, 0.3), (0.3, 0.4)):
        ss = [s for s in att if a - 1e-9 <= s['tS'] < b - 1e-9 and s['tS'] < fcut and s.get('o.aRaw') is not None]
        if not ss:
            break
        m = max(ss, key=lambda s: abs(s['o.aRaw']))
        rails = [s['o.rail'] for s in ss if s.get('o.rail') is not None]
        wins.append({'max': abs(m['o.aRaw']) * DEG, 'room': (m.get('o.aRoom') or 0) * DEG, 'railPP': (max(rails) - min(rails)) if rails else None})
    rec['loopWins'] = wins
    rec['loopSign'] = bool(wins) and all(wins[i + 1]['max'] > wins[i]['max'] for i in range(len(wins) - 1)) and wins[-1]['max'] > wins[-1]['room'] and (len(wins) == 3 or fall is not None)
    # The fall.
    if fall is not None and att:
        last = att[-1]
        off = next((s for s in order if s.get('f.at') == 0), None)
        rec['ft'] = off.get('f.ft') if off else None
        rec['lim'] = last.get('f.lim'); rec['side'] = last.get('w.cT')
        rec['railFall'] = last.get('o.rail'); rec['pitchFall'] = last.get('p.pit')
        p0 = rec['@0']['pitch']
        rec['noseUp'] = None if p0 is None or last.get('p.pit') is None else last['p.pit'] - p0
        h = last.get('o.hdg'); sl = last.get('b.sl'); rail = last.get('o.rail')
        if None not in (h, rail) and sl:
            dot = math.cos(math.radians(h)) * sl[0] - math.sin(math.radians(h)) * sl[1]
            rec['roll'] = 'in' if rail * dot > 0 else 'out' if rail * dot < 0 else '?'
        upto = [s for s in att if s['tS'] <= fall + 1e-9]
        marks = {}
        for name, thr in (('roll', 15), ('roll10', 10), ('roll25', 25)):
            marks[name] = first_held(upto, lambda s, thr=thr: s.get('o.rail') is not None and abs(s['o.rail']) >= thr)
        for name, thr in (('pitch', 10), ('pitch7', 7), ('pitch15', 15)):
            marks[name] = None if p0 is None else first_held(upto, lambda s, thr=thr: s.get('p.pit') is not None and s['p.pit'] - p0 >= thr)
        lg = next((s for s in upto if s.get('f.res') is not None and s['f.res'] <= 0.10), None)
        marks['legs'] = lg['tS'] if lg else None
        marks['legsLim'] = lg.get('f.lim') if lg else None
        marks['T'] = next((s['tS'] for s in upto if (s.get('p.pit') or -99) >= 15 and (s.get('f.vW') or 99) < 3.0 and (s.get('b.aoc') or -99) > 0.5), None)
        marks['froth'] = next((s['tS'] for s in upto if (s.get('f.fr') or 0) <= -0.05), None)
        rec['marks'] = marks

        def first_of(r, p):
            c = [(marks[r], 0, 'roll'), (marks[p], 1, 'pitch'), (marks['legs'], 2, 'legs')]
            c = [x for x in c if x[0] is not None]
            return min(c)[2] if c else 'unmarked'
        rec['bsub'] = first_of('roll', 'pitch')
        rec['bsubSens'] = {f'{r}/{p}': first_of(r, p) for r in ('roll10', 'roll', 'roll25') for p in ('pitch7', 'pitch', 'pitch15')}
        rec['wsub'] = 'T' if marks['T'] is not None else ('N' if rec['side'] == 'nose' else 'L') if marks['froth'] is not None else 'other'
    # The twin.
    rows = sorted(tx.get(wave, []), key=lambda d: d['t'])
    t0 = sr['t']
    rec['twin'] = {}
    for dt in (0, 0.7, 1.0):
        d = twin_at(rows, t0 + dt)
        rec['twin'][dt] = None if d is None else {'vW': d['vW'], 'aoc': d['aoc'], 'fv': d['fv'], 'ph': d['ph'], 'at': d['at'],
                                                  'passed': (d['fv'] == 1 and d['aoc'] is not None and d['aoc'] <= 0) or (d['pass'] is not None and d['pass'] <= d['t'] + 1e-9)}
    last = rows[-1] if rows else None
    rec['twinLast'] = None if last is None else {k: last[k] for k in ('t', 'ph', 'at', 'vW', 'fv', 'aoc', 'arr', 'pass')} | {'dt': last['t'] - t0}
    rec['twinFull'] = all(twin_at(rows, t0 + k / 60) is not None for k in range(0, 61))
    rec['twinMin07'] = min((d['vW'] for d in rows if t0 - HALF <= d['t'] <= t0 + 0.7 + HALF), default=None)
    rec['cls'] = {str(thr): klass(rows, t0, thr) for thr in (3.0, 3.6, 4.2)}
    return rec


def main():
    d, out = sys.argv[1], sys.argv[2]
    seeds = [int(s) for s in sys.argv[3:]] or list(range(1, 21))
    recs, nostand, twins = [], [], []
    for seed in seeds:
        steps, summ, stand, tx = load(f'{d}/big_s{seed}.jsonl')
        for (wave, script) in sorted(summ):
            if script not in SCRIPTS:
                continue
            if (wave, script) not in stand:
                nostand.append({'seed': seed, 'wave': wave, 'script': script, 'pop': summ[(wave, script)]['pop'], 'fell': summ[(wave, script)]['fell']})
                continue
            recs.append(record(seed, wave, script, steps.get((wave, script), {}), summ, stand, tx))
        # R2: the twin per wave and the cue times of every rider of the wave.
        for (wave, script), sm in sorted(summ.items()):
            if script == 'twin':
                others = {s: summ.get((wave, s)) for s in SCRIPTS}
                twins.append({'seed': seed, 'wave': wave, 'twinCue': sm['cue'], 'cues': {s: o['cue'] for s, o in others.items() if o},
                              'pops': {s: o['pop'] for s, o in others.items() if o}, 'stands': {s: o['stand'] for s, o in others.items() if o},
                              'nTwin': sum(1 for (w, s) in summ if w == wave and s == 'twin'), 'txRows': len(tx.get(wave, []))})
    json.dump({'stands': recs, 'nostand': nostand, 'twins': twins}, open(out, 'w'), default=str)
    print(f'{len(recs)} stands, {len(nostand)} rides without a stand, {len(twins)} twins -> {out}')


main()
