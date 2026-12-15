"""Round B, the second reader (REGISTRATION.md §1): its own loader and its own episode code, sharing nothing with load.py,
episodes.py or sign.py. It recounts the falls by class, the run-aways (R1), the deep leans and what became of them, the
held leans, and the hits of the two chosen signs (read from chosen.json, thresholds only).

usage: python3 -I second.py <runs root> <seed list, e.g. 1,2,3,4,5> <chosen.json>
  <runs root> holds C/on, T/on/T1, T/on/T2 (3.9z phase 2's `runs`, or this round's).
"""
import json, sys

root, seeds, chosen = sys.argv[1].rstrip('/'), [int(s) for s in sys.argv[2].split(',')], json.load(open(sys.argv[3]))
LEAN_THR = chosen['chosen']['thr']; RATE_THR, SPEED_THR = chosen['held']['thr']
assert chosen['chosen']['cand'] == 4 and chosen['chosen']['read'] == 1 and chosen['held']['cand'] == 21 and chosen['held']['read'] == 0


def rides(path):
    """One list of (tS, f row, o row) per (script, wave), in file order, standing steps only; and the summaries."""
    f_rows, o_rows, summ = {}, {}, {}
    for line in open(path):
        head = line[:16]
        if head.startswith('{"kind":"f",'): d = json.loads(line); f_rows.setdefault((d['script'], d['wave']), []).append(d)
        elif head.startswith('{"kind":"o",'): d = json.loads(line); o_rows.setdefault((d['script'], d['wave']), []).append(d)
        elif head.startswith('{"kind":"summa'):
            d = json.loads(line)
            if 'script' in d: summ[(d['script'], d['wave'])] = d
    out = {}
    for key, s in summ.items():
        if s.get('stand') is None: continue
        fs = {round(d['tS'] * 60): d for d in f_rows.get(key, [])}
        steps = [(n, fs[n], d) for d in o_rows.get(key, []) for n in [round(d['tS'] * 60)] if n in fs]
        steps.sort(key=lambda x: x[0])
        out[key] = (s, steps, fs)
    return out


def klass(s, fs):
    t = s['fellAfterStand']
    if t is None or t >= 8: return 'lasting'
    if t < 2: return 'takeoff'
    v = sorted(d['vW'] for d in fs.values() if t - 0.6 <= d['tS'] <= t - 0.3)
    if v:
        m = v[len(v) // 2] if len(v) % 2 else (v[len(v) // 2 - 1] + v[len(v) // 2]) / 2
        if m < 6: return 'stall'
    return 'balance' if s['cause'] == 'balance' else 'other'


tot = {'falls': {}, 'r1': 0, 'fell': 0, 'back': 0, 'held_fell': 0, 'held_back': 0, 's4': [0, 0], 's21h': [0, 0], 's21a': [0, 0]}
for name, sub in (('T1', 'T/on/T1'), ('T2', 'T/on/T2'), ('C', 'C/on')):
    counts = {}; r1 = 0
    for seed in seeds:
        for key, (s, steps, fs) in rides(f'{root}/{sub}/big_s{seed}.jsonl').items():
            c = klass(s, fs); counts[c] = counts.get(c, 0) + 1
            if name == 'T1': continue
            lean = {n: o['bank'] for n, f, o in steps}; deck = {n: o['roll'] for n, f, o in steps}; order = [n for n, f, o in steps]
            last = order[-1]
            if c == 'balance':
                side = 1 if lean[last] > 0 else -1
                if last - 30 in lean and side * lean[last - 30] >= 35: r1 += 1
            t = s['fellAfterStand']; end = round((t if t is not None else 8) * 60)
            armed = True; prev = -10 ** 6
            for n in order:
                a = abs(lean[n])
                if a >= 45 and n < end - 24:
                    if armed and n - prev > 30:
                        armed = False; side = 1 if lean[n] > 0 else -1
                        back = any(m > n and abs(lean[m]) < 30 and m < end - 12 for m in order)
                        under = [m for m in order if m < n and side * deck[m] < 30]
                        if under:
                            z = min(m for m in order if m > under[-1])
                            tot['back' if back else 'fell'] += 1
                            stick = {m: f['st'] * side for m, f, o in steps}
                            ease = next((m for m in order if m >= z and abs(stick[m]) < 0.95), None)
                            held = stick[z] >= 0.95 and (ease is None or ease - z >= 18)
                            if held: tot['held_back' if back else 'held_fell'] += 1
                            i = 0 if not back else 1
                            if z + 6 in lean and side * lean[z + 6] >= LEAN_THR: tot['s4'][i] += 1
                            if z + 3 in lean and z - 3 in lean:
                                rate = side * (lean[z + 3] - lean[z - 3]) * 10
                                if rate >= RATE_THR and fs[z]['vW'] >= SPEED_THR:
                                    tot['s21a'][i] += 1
                                    if held: tot['s21h'][i] += 1
                    prev = n
                elif a < 30: armed = True
    print(name, dict(sorted(counts.items())), '' if name == 'T1' else f'run-aways (R1) {r1}')
    tot['r1'] += r1 if name != 'T1' else 0
print(f"T2 and C: run-aways (R1) {tot['r1']}; deep leans {tot['fell'] + tot['back']}: fell first {tot['fell']}, came back {tot['back']}; held: fell first {tot['held_fell']}, came back {tot['held_back']}")
print(f"the sign of §4 (lean at z + 0.1 s at {LEAN_THR:.2f} deg or more): flags {tot['s4'][0]} of {tot['fell']} that fell first, {tot['s4'][1]} of {tot['back']} that came back")
print(f"the sign of A2 (lean rate at z at {RATE_THR:.2f} deg/s or more and speed at {SPEED_THR:.2f} m/s or more): held leans {tot['s21h'][0]} of {tot['held_fell']} and {tot['s21h'][1]} of {tot['held_back']}; all leans {tot['s21a'][0]} of {tot['fell']} and {tot['s21a'][1]} of {tot['back']}")
