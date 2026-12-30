"""plans.py low <out.json> : the first low turn without a button from every place at the reef: begun 0.1, 0.4, 0.7, 1.0 or 1.3 s after the stand, L2 (Crouch) or R2 (Low) held from the stand, the stick held on to the end.
plans.py hands <today's low run> <the trial's> <today's tapes' folder> <the trial's> <today's out.json> <the trial's> [most 60] : THE SAME low turns on both floors, those that met the wall on both (`meet.foot`, 0.6 s or more after the stick), at most so many a wave, evenly taken from all of them by place and beginning; on each floor the legs and the stick are let go and the button
pressed 0.3 or 0.4 s before the foot of that very ride on that very floor, the stick thrown over at the foot; with today's order of the shoulders (T) and with the shoulders leading (L1). It also writes <out>.go.json: only the places that are needed."""
import json, sys, os
import numpy as np
L1 = {'turn': {'its': {'shoulders': [1.6, -.48, -.48]}}}
def low():
    A = []
    for b in (.1, .4, .7, 1.0, 1.3):
        for st, (l, r) in (('Crouch', (1, 0)), ('Low', (0, 1))): A.append({'name': f'b{b:.1f}|{st}|held on', 'steps': [{'l2': l, 'r2': r, 'stick': 0, 'until': {'t': b}}, {'l2': l, 'r2': r, 'stick': [1, 0, .1]}], 'trims': False, 'ends': round(max(b + 4.2, 5.2), 2)})
    return A
def hand(arm, name, foot, q, form):
    b = float(name.split('|')[0][1:]); st = name.split('|')[1]; l, r = (1, 0) if st == 'Crouch' else (0, 1); x = foot - b; free = {'l2': 0, 'r2': 0, 'snap': 1}
    if x - q < .2: return None
    p = {'name': f"{arm}|b{b:.1f}|{st}|{form}|btn {q:.2f}", 'arms': [arm], 'steps': [{'l2': l, 'r2': r, 'stick': 0, 'until': {'t': b}}, {'l2': l, 'r2': r, 'stick': [1, 0, .1], 'until': {'t': round(x - q, 4)}}, {**free, 'stick': [0, 0, .1], 'until': {'t': q}}, {**free, 'stick': [-1, 0, .1], 'until': {'t': .8}}, {'stick': 0, 'snap': 0}], 'trims': False, 'ends': round(foot + 2.0, 2)}
    return {**p, 'set': L1} if form == 'L1' else p
if __name__ == '__main__':
    if sys.argv[1] == 'low': json.dump(low(), open(sys.argv[2], 'w')); print(len(low()), 'plans'); sys.exit()
    from meet import rides, foot
    runs, tapes, outs = sys.argv[2:4], sys.argv[4:6], sys.argv[6:8]; most = int(sys.argv[8]) if len(sys.argv) > 8 else 60; F = []
    for run in runs: F.append({(j['arm'], j['name']): (o['foot'] if (o := foot(j, x, c)) else None, j['wave']) for j, x, c in rides(run)})
    good = [{k for k, (f, _) in q.items() if f is not None and f - float(k[1].split('|')[0][1:]) >= .6} for q in F]; both = sorted(good[0] & good[1]); pick = both if len(both) <= most else [both[int(k)] for k in np.linspace(0, len(both) - 1, most).round()]
    for q, tape, out in zip(F, tapes, outs):
        A = [h for a, n in pick for form in ('T', 'L1') for b in (.3, .4) if (h := hand(a, n, q[a, n][0], b, form))]; json.dump(A, open(out, 'w'))
        if pick: w = str(q[pick[0]][1]); P = json.load(open(tape + '/places.json'))[w]; json.dump({w: {a: P[a] for a in sorted({a for a, _ in pick})}}, open(out.replace('.json', '.go.json'), 'w'))
    print(f"{os.path.basename(runs[0])}: low turns {len(F[0])} and {len(F[1])}, meet the wall in time {len(good[0])} and {len(good[1])}, on both floors {len(both)}, taken {len(pick)}, hands {len(A)} on each floor")
