"""3.9w gate 0 (REGISTRATION.md §2-§4 and §7): the replay read three ways, the line and the decision. Read only; it
reads `climbread.py`'s `turns.jsonl` and runs no game. 3.9h's `replay.py` (copied unchanged beside this file) is
imported and used as it stands for the check, soft and strict; the middle way is a copy of its `replay()` with only the
change of speed's line changed (REGISTRATION §2), and the copy is checked against `replay.py` on soft and strict first.

usage: python3 -I dose.py <turns.jsonl> <out json> [ARMS=on,off]
  prints the tables (markdown) and writes the picture's JSON.
"""
import importlib.util
import json
import math
import os
import statistics as stt
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('replay39h', os.path.join(HERE, 'replay.py'))
RP = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(RP)
DT, N4, series, measured, med = RP.DT, RP.N4, RP.series, RP.measured, RP.med
DOSES = (0.2, 0.4, 0.6, 0.8, 1.0, 1.2)
GATE = (0.6, 1.0)


def replay_way(r, way, nofall, shift_default, medians, fixed=None):
    """`replay.py`'s `replay()` for change {'delay'} (+ 'nofall'), with the change of speed read per `way`:
    'soft' at step i; 'strict' at step i + s; 'middle' at i + s while i < K (the ride's own tk, in steps), else at i.
    fixed None: the ride's own delay; fixed 0: nothing changed."""
    S = series(r)
    n = len(S)
    fell = r.get('fell') is not None and n <= N4
    g, v, th = r['aoc0'], r['vW0'], r['th0']
    c_eff = r['cs0'] - (r.get('fd0') or 0.0)
    led = r.get('ledger')
    shift = round((fixed if fixed is not None else (led[1] + led[2]) if led else shift_default) / DT)
    if n > 0:
        th += r['ser'][min(shift, n - 1)][1] or 0.0
    K = round(r['tk'] / DT) if r.get('tk') is not None else None
    gmax = g
    past = False
    for i in range(N4):
        j = i + shift
        if j < n:
            w = S[j]['yaw']
        elif nofall and fell and medians['yaw'][min(j, N4 - 1)] is not None:
            w = medians['yaw'][min(j, N4 - 1)]
        elif not fell and n > 0:
            w = S[n - 1]['yaw']
        else:
            return 'neither', i * DT, v
        if i < n:
            if way == 'soft':
                moved = False
            elif way == 'strict':
                moved = True
            else:
                moved = K is None or i < K
            a = S[min(j, n - 1)]['dv'] if moved else S[i]['dv']
        elif nofall and fell and medians['dv'][i] is not None:
            a = medians['dv'][i]
        elif not fell and n > 0:
            a = S[n - 1]['dv']
        else:
            return 'neither', i * DT, v
        th += w * DT
        v += a * DT
        dg = v * math.cos(math.radians(th)) - c_eff
        g += dg * DT
        if g > gmax:
            gmax = g
        elif g < gmax - 0.05:
            past = True
        if v < 6:
            return 'stalled', (i + 1) * DT, v
        if past and g <= 6:
            return 'arrived', (i + 1) * DT, v
    return 'neither', 4.0, v


def sample(recs, arm):
    return [r for r in recs if r['arm'] == arm and 'climb' in r['script'] and r['ord'] == 1 and r.get('ser') and r.get('aoc0') is not None
            and r.get('cs0') is not None and r.get('th0') is not None]


def prep(mine):
    leds = [r['ledger'][1] + r['ledger'][2] for r in mine if r.get('ledger')]
    shift_default = med(leds) or 0.0
    stood = [r for r in mine if len(r['ser']) > N4]
    medians = {'yaw': [], 'dv': [], 'rail': []}
    SER = {id(r): series(r) for r in mine}
    for i in range(N4):
        pool = [SER[id(r)][i] for r in stood if i < len(SER[id(r)])]
        if len(pool) < 3:
            pool = [SER[id(r)][i] for r in mine if i < len(SER[id(r)])]
        for key in medians:
            medians[key].append(med([p[key] for p in pool]) if pool else None)
    return shift_default, medians, len(leds), len(stood)


def tally(res):
    arr = [x for x in res if x[0] == 'arrived']
    return {'arrived': len(arr), 'a8': sum(1 for x in arr if x[2] >= 8), 'v50': med([x[2] for x in arr]), 't50': med([x[1] for x in arr]),
            'stalled': sum(1 for x in res if x[0] == 'stalled'), 'neither': sum(1 for x in res if x[0] == 'neither')}


def f2(x):
    return '—' if x is None else f'{x:.2f}'


def stood4(r):
    return r.get('t_fall') is None or r['t_fall'] > 4.0


def arm_tables(recs, arm, out):
    mine = sample(recs, arm)
    labelled = [r for r in recs if r['arm'] == arm and 'climb' in r['script'] and r['ord'] == 1]
    n = len(mine)
    print(f'## {arm}: the climb drives\' first climbs\n')
    if not n:
        print('(none)\n')
        return None
    shift_default, medians, nled, nstood_ser = prep(mine)
    # the sample (§7)
    meas = [measured(r) for r in mine]
    st4 = [r for r in mine if stood4(r)]
    fell = [r for r in mine if r.get('fell') is not None]
    fell4 = [r for r in mine if not stood4(r)]
    print('**The sample** [M]\n')
    print('| first climbs labelled | with a valid wave frame at the label (the sample) | stood 4 s from the label | fell within 4 s of the label | fell by 8 s after the stand | measured: stalled (vW < 6 within 4 s) | falls that are balance falls under 6 m/s (`stall`) | per drive (climb / climb1) |')
    print('|---|---|---|---|---|---|---|---|')
    print(f'| {len(labelled)} | {n} | {len(st4)} | {len(fell4)} | {len(fell)} | {sum(1 for m in meas if m[0] == "stalled")} | {sum(1 for r in mine if r.get("stall"))} | '
          f'{sum(1 for r in mine if r["script"] == "hisway:climb")} / {sum(1 for r in mine if r["script"] == "hisway:climb1")} |\n')
    # the time from full lock to tk (§7)
    full = [sum(r['ledger'][1:]) for r in mine if r.get('ledger')]
    parts = [[r['ledger'][k] for r in mine if r.get('ledger')] for k in (1, 2, 3)]
    tks = [r['tk'] for r in mine if r.get('tk') is not None]
    print(f'**The time from full lock to tk** [M]: p50 {f2(med(full))} s over {len(full)} rides with a ledger (parts p50 {f2(med(parts[0]))}, {f2(med(parts[1]))}, {f2(med(parts[2]))} s); '
          f'tk reached on {len(tks)} of {n}, p50 {f2(med(tks))} s after the label. The rider\'s delay (parts 1 + 2) p50 {f2(shift_default)} s ({nled} rides).\n')
    # the check (R2)
    conf = {}
    right = 0
    right4 = 0
    for r in mine:
        m = measured(r)[0]
        p = RP.replay(r, set(), shift_default, medians)[0]
        conf[(m, p)] = conf.get((m, p), 0) + 1
        right += m == p
        if stood4(r):
            right4 += m == p
    kinds = ('arrived', 'stalled', 'neither')
    print('**The check (R2)** [C]: the replay with nothing changed against the measured rides\n')
    print('| measured \\ replayed | ' + ' | '.join(kinds) + ' |')
    print('|---|' + '---|' * len(kinds))
    for m in kinds:
        print(f'| {m} | ' + ' | '.join(str(conf.get((m, p), 0)) for p in kinds) + ' |')
    print(f'\nCalled right: {right} of {n} ({100 * right / n:.0f} %; two thirds needed: {"met" if right * 3 >= 2 * n else "NOT met"}). '
          f'On the {len(st4)} that stood 4 s: {right4} of {len(st4)} ({(100 * right4 / len(st4)) if st4 else 0:.0f} %; {"met" if st4 and right4 * 3 >= 2 * len(st4) else "NOT met"}).\n')
    marr = [x for x in meas if x[0] == 'arrived']
    print(f'**Measured** [M]: arrived {len(marr)} (at 8 m/s or more {sum(1 for x in marr if x[2] >= 8)}; vW there p50 {f2(med([x[2] for x in marr]))}), '
          f'stalled {sum(1 for x in meas if x[0] == "stalled")}, neither {sum(1 for x in meas if x[0] == "neither")}.\n')
    # the self-check of the copy
    bad = 0
    for r in mine:
        for fx in (None, 0.0) + DOSES:
            for nf in (False, True):
                ch = {'delay'} | ({'nofall'} if nf else set())
                if replay_way(r, 'soft', nf, shift_default, medians, fx) != RP.replay(r, ch, shift_default, medians, fixed=fx):
                    bad += 1
                if replay_way(r, 'strict', nf, shift_default, medians, fx) != RP.replay(r, ch | {'dvmoved'}, shift_default, medians, fixed=fx):
                    bad += 1
    print(f'The middle way\'s copy of `replay()` against `replay.py` on soft and strict ({n} rides x 8 shifts x 2 fall rules x 2 ways): {bad} differ.\n')
    # the replay table
    print('**The replay table** [I] (arrived at 8 m/s or more, of the sample; own falls, and no fall as the upper bound)\n')
    print('| shift | soft: arrived / at 8+ | strict: arrived / at 8+ | middle: arrived / at 8+ | soft, no fall: at 8+ | strict, no fall: at 8+ | middle, no fall: at 8+ | soft v p50 | strict v p50 | middle v p50 |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    curves = {w: {'falls': {}, 'nofall': {}} for w in ('soft', 'strict', 'middle')}
    curves4 = {w: {'falls': {}, 'nofall': {}} for w in ('soft', 'strict', 'middle')}
    rows4 = []
    is4 = [stood4(r) for r in mine]
    for label, fx in [('nothing changed', 0.0), (f'the ride\'s own delay (p50 {shift_default:.2f} s)', None)] + [(f'{d:.1f} s', d) for d in DOSES]:
        T = {}
        for w in ('soft', 'strict', 'middle'):
            for nf in (False, True):
                res = [replay_way(r, w, nf, shift_default, medians, fx) for r in mine]
                T[(w, nf)] = tally(res)
                T[(w, nf, 4)] = tally([x for x, k in zip(res, is4) if k])
        print(f'| {label} | {T[("soft", False)]["arrived"]} / {T[("soft", False)]["a8"]} | {T[("strict", False)]["arrived"]} / {T[("strict", False)]["a8"]} | '
              f'{T[("middle", False)]["arrived"]} / {T[("middle", False)]["a8"]} | {T[("soft", True)]["a8"]} | {T[("strict", True)]["a8"]} | {T[("middle", True)]["a8"]} | '
              f'{f2(T[("soft", False)]["v50"])} | {f2(T[("strict", False)]["v50"])} | {f2(T[("middle", False)]["v50"])} |')
        key = 'own' if fx is None else f'{fx:.1f}'
        for w in ('soft', 'strict', 'middle'):
            curves[w]['falls'][key] = T[(w, False)]['a8']
            curves[w]['nofall'][key] = T[(w, True)]['a8']
            curves4[w]['falls'][key] = T[(w, False, 4)]['a8']
            curves4[w]['nofall'][key] = T[(w, True, 4)]['a8']
        rows4.append(f'| {label} | ' + ' | '.join(f'{T[(w, nf, 4)]["arrived"]} / {T[(w, nf, 4)]["a8"]}' for nf in (False, True) for w in ('soft', 'strict', 'middle')) + ' |')
    print()
    print(f'**Amendment A.1: the same among the {sum(is4)} rides that stood 4 s from the label** [I] (arrived / at 8 m/s or more; the rest of each count above is rides that fell within 4 s of the label)\n')
    print('| shift | soft | strict | middle | soft, no fall | strict, no fall | middle, no fall |')
    print('|---|---|---|---|---|---|---|')
    print('\n'.join(rows4))
    print()
    return {'n': n, 'labelled': len(labelled), 'stood4': len(st4), 'fell4': len(fell4), 'measured_arrived8': sum(1 for x in marr if x[2] >= 8),
            'measured_arrived': len(marr), 'check_right': right, 'check_right_stood4': right4, 'full_lock_to_tk_p50': med(full), 'delay_p50': shift_default,
            'curves': curves, 'curves_stood4': curves4, 'copy_differs': bad}


def main():
    path, out_json = sys.argv[1], sys.argv[2]
    arms = (sys.argv[3] if len(sys.argv) > 3 else 'on,off').split(',')
    recs = [json.loads(line) for line in open(path)]
    res = {}
    for arm in arms:
        res[arm] = arm_tables(recs, arm, out_json)
    on = res.get('on')
    if on:
        line = math.ceil(on['n'] / 5)
        soft10, strict10 = on['curves']['soft']['falls']['1.0'], on['curves']['strict']['falls']['1.0']
        if soft10 < line:
            dec = f'1. soft under the line ({soft10} < {line}): stop; no design is needed for a sooner turn'
        elif strict10 >= line:
            dec = f'2. strict at the line or over ({strict10} >= {line}): the design may follow'
        else:
            dec = f'3. only soft at the line or over (soft {soft10} >= {line}, strict {strict10} < {line}): the probe, after the coordinator\'s word'
        print('## The line and the decision (REGISTRATION §3-§4)\n')
        print(f'The line [C]: a fifth of the on arm\'s {on["n"]} first climbs, rounded up: **{line}**. At 1.0 s, own falls [I]: soft {soft10}, strict {strict10}, '
              f'middle {on["curves"]["middle"]["falls"]["1.0"]} (reported only). At 0.6 s: soft {on["curves"]["soft"]["falls"]["0.6"]}, strict {on["curves"]["strict"]["falls"]["0.6"]}, '
              f'middle {on["curves"]["middle"]["falls"]["0.6"]}.\n')
        print(f'**The decision by §3.4: {dec}.**')
        res['line'] = line
        res['decision'] = dec
    res['probe'] = None
    res['note'] = ('3.9w gate 0: arrivals back within 6 m of the crest at 8 m/s or more, within 4 s of the label, of the climb drives\' first climbs '
                   '(replay [I]; 3.9h replay.py). curves[way][falls|nofall][shift s] (falls: the arm\'s own falls); "0.0" is nothing changed, "own" each ride\'s own delay.')
    with open(out_json, 'w') as f:
        json.dump(res, f, indent=1)


if __name__ == '__main__':
    main()
