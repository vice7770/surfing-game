"""plans.py low <out.json> : the first low turn without a button from every place at the reef: begun 0.1, 0.4, 0.7, 1.0 or 1.3 s after the stand, L2 (Crouch) or R2 (Low) held from the stand, the stick held on to the end.
plans.py hands <low run> <tapes' folder> <out.json> [most 60] : for the low turns of that run that met the wall (`meet.foot`), at most so many a wave, evenly taken from all of them by place and beginning: the legs and the stick let go and the button
pressed 0.3 or 0.4 s before the foot of that very ride, the stick thrown over at the foot; with today's order of the shoulders (T) and with the shoulders leading (L1). It also writes <tapes' folder>/go-<out's name>: only the places that are needed."""
import json, sys, os
import numpy as np
L1 = {'turn': {'its': {'shoulders': [1.6, -.48, -.48]}}}
def low():
    A = []
    for b in (.1, .4, .7, 1.0, 1.3):
        for st, (l, r) in (('Crouch', (1, 0)), ('Low', (0, 1))): A.append({'name': f'b{b:.1f}|{st}|held on', 'steps': [{'l2': l, 'r2': r, 'stick': 0, 'until': {'t': b}}, {'l2': l, 'r2': r, 'stick': [1, 0, .1]}], 'trims': False, 'ends': round(b + 4.2, 2)})
    return A
def hand(arm, name, foot, q, form):
    b = float(name.split('|')[0][1:]); st = name.split('|')[1]; l, r = (1, 0) if st == 'Crouch' else (0, 1); x = foot - b; free = {'l2': 0, 'r2': 0, 'snap': 1}
    if x - q < .2: return None
    p = {'name': f"{arm}|b{b:.1f}|{st}|{form}|btn {q:.2f}", 'arms': [arm], 'steps': [{'l2': l, 'r2': r, 'stick': 0, 'until': {'t': b}}, {'l2': l, 'r2': r, 'stick': [1, 0, .1], 'until': {'t': round(x - q, 4)}}, {**free, 'stick': [0, 0, .1], 'until': {'t': q}}, {**free, 'stick': [-1, 0, .1], 'until': {'t': .8}}, {'stick': 0, 'snap': 0}], 'trims': False, 'ends': round(foot + 2.0, 2)}
    return {**p, 'set': L1} if form == 'L1' else p
if __name__ == '__main__':
    if sys.argv[1] == 'low': json.dump(low(), open(sys.argv[2], 'w')); print(len(low()), 'plans'); sys.exit()
    from meet import rides, foot
    run, tapes, out = sys.argv[2:5]; most = int(sys.argv[5]) if len(sys.argv) > 5 else 60; got = []; tried = 0
    for j, x, c in rides(run):
        tried += 1; o = foot(j, x, c)
        if o and o['foot'] is not None and o['foot'] - float(j['name'].split('|')[0][1:]) >= .6: got.append((j['arm'], j['name'], o['foot'], j['wave']))
    got.sort(); pick = got if len(got) <= most else [got[int(k)] for k in np.linspace(0, len(got) - 1, most).round()]; A = [h for a, n, f, _ in pick for form in ('T', 'L1') for q in (.3, .4) if (h := hand(a, n, f, q, form))]
    json.dump(A, open(out, 'w'))
    if got: P = json.load(open(tapes + '/places.json'))[str(got[0][3])]; json.dump({str(got[0][3]): {a: P[a] for a in sorted({p['arms'][0] for p in A})}}, open(out.replace('.json', '.go.json'), 'w'))
    print(f'{os.path.basename(run)}: low turns {tried}, meet the wall {len(got)}, taken {len(pick)}, hands {len(A)}')
