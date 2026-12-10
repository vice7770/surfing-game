"""3.9q 1c, the coordinator's 12:24 addition: the drawn body's lean beside the physics' bank, through each turn.

usage: python3 -I bodylean.py <body dir> <runs dir> [<arm> ...]     arms default bd/A0 bd/A1
Joins each ride's body rows (`<body dir>/<arm>/big_s<seed>_w<wave>.jsonl`, the `k` rows) with the same run's `o` rows
(`<runs dir>/<arm>/big_s<seed>.jsonl`, `hisway:sline`, by wave and frame; 1c's run equals 1a's row for row). Per turn
(the k rows' turn index; up = phase 1, down = 2), all + toward the turn:
- the drawn body's lean: the gauge's `lean` (the feet's middle to the neck, from the world's vertical) and `trunkTilt`
  (the trunk from the world's vertical), + toward the toes, times +1 on a toes-side turn and -1 on a heels-side one;
- the physics' bank (`o.bank`, the rider's own lean from the world's vertical) times the turn's side (the stick's sign at
  the turn's first step, as `upturn.py`);
- each at the turn's first step, at +0.1 s and +0.5 s, and its mean rate over 0.1-0.5 s ((v(0.5) - v(0.1)) / 0.4 s; turns
  standing past 0.5 s only); and the turn's end (fall within 0.5 s of its end, or held).
"""
import json
import os
import statistics as stt
import sys


def med(v, n=1):
    v = [x for x in v if x is not None]
    if not v:
        return '-'
    v.sort()
    lo, hi = v[int(0.1 * (len(v) - 1))], v[int(round(0.9 * (len(v) - 1)))]
    return f'{stt.median(v):.{n}f} ({lo:.{n}f}..{hi:.{n}f})'


def fm(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def physics(runs, arm, seed):
    O, S, falls = {}, {}, {}
    for line in open(os.path.join(runs, arm, f'big_s{seed}.jsonl')):
        r = json.loads(line)
        if r.get('script') != 'hisway:sline':
            continue
        if r['kind'] == 'summary':
            falls[r['wave']] = r.get('fellAfterStand')
        elif r['kind'] in ('o', 's') and 'tS' in r:
            (O if r['kind'] == 'o' else S).setdefault(r['wave'], {})[round(r['tS'] * 60)] = r
    return O, S, falls


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    body, runs, arms = args[0], args[1], args[2:] or ['bd/A0', 'bd/A1']
    for arm in arms:
        d = os.path.join(body, arm)
        cache = {}
        rows_out = []
        for name in sorted(os.listdir(d)):
            if not name.endswith('.jsonl'):
                continue
            rows = [json.loads(line) for line in open(os.path.join(d, name))]
            meta = rows[0]
            seed, wave = meta['seed'], meta['wave']
            if seed not in cache:
                cache[seed] = physics(runs, arm, seed)
            O, S = cache[seed][0].get(wave, {}), cache[seed][1].get(wave, {})
            fell = cache[seed][2].get(wave)
            k = {round(r['tS'] * 60): r for r in rows if r['kind'] == 'k'}
            by = {}
            for f, r in sorted(k.items()):
                if r['ph'] in (1, 2) and r['turn']:
                    by.setdefault(r['turn'], []).append(f)
            for n, frames in sorted(by.items()):
                f0, f1 = frames[0], frames[-1]
                ph = k[f0]['ph']
                st = S.get(f0, {}).get('st') or k[f0].get('steer') or 0
                sg = 1 if st > 0 else -1
                side = 'toes' if (k[f0].get('steer') or 0) * (1 if meta.get('stance') == 'regular' else -1) <= 0 else 'heels'
                toes = 1 if side == 'toes' else -1

                def at(dt, key):
                    f = f0 + round(dt * 60)
                    if f > f1 or f not in k:
                        return None
                    if key == 'bank':
                        return sg * O[f]['bank'] if f in O else None
                    v = k[f].get(key)
                    return None if v is None else toes * v
                vals = {}
                for key in ('lean', 'tT', 'bank'):
                    a, b = at(0.1, key), at(0.5, key)
                    vals[key] = (at(0.0, key), a, b, None if a is None or b is None else (b - a) / 0.4)
                end_t = f1 / 60
                falls_in = fell is not None and fell <= end_t + 0.5 + 1e-9
                rows_out.append({'ride': f's{seed} w{wave}', 'turn': n, 'ph': ph, 'side': side, 'len': (f1 - f0) / 60,
                                 'end': 'fall' if falls_in else 'held', 'v': vals})
        print(f'\n### {arm}: the drawn body\'s lean beside the physics\' bank (+ toward the turn, deg; rates deg/s over 0.1-0.5 s)')
        for ph, label in ((1, 'up'), (2, 'down')):
            ts = [r for r in rows_out if r['ph'] == ph]
            if not ts:
                continue
            print(f'\n#### {label} turns: {len(ts)}; standing past 0.5 s: {sum(1 for r in ts if r["v"]["bank"][3] is not None)}')
            print('\n| | drawn lean (feet to neck) | drawn trunk tilt | physics bank |')
            print('| --- | --- | --- | --- |')
            for i, lab in ((0, 'at the first step'), (1, 'at +0.1 s'), (2, 'at +0.5 s'), (3, 'rate over 0.1-0.5 s')):
                print(f"| {lab} | {med([r['v']['lean'][i] for r in ts])} | {med([r['v']['tT'][i] for r in ts])} | {med([r['v']['bank'][i] for r in ts])} |")
            for e in ('fall', 'held'):
                te = [r for r in ts if r['end'] == e and r['v']['bank'][3] is not None]
                if te:
                    print(f"- {e} ({len(te)}): rate over 0.1-0.5 s, drawn lean {med([r['v']['lean'][3] for r in te], 0)}, trunk tilt {med([r['v']['tT'][3] for r in te], 0)}, physics bank {med([r['v']['bank'][3] for r in te], 0)} deg/s")
            print('\n| ride | turn | side | length s | end | lean drawn / trunk / physics at 0, 0.1, 0.5 s | rates 0.1-0.5 s drawn / trunk / physics |')
            print('| --- | --- | --- | --- | --- | --- | --- |')
            for r in ts:
                v = r['v']
                trip = ' ; '.join('/'.join(fm(v[key][i]) for key in ('lean', 'tT', 'bank')) for i in (0, 1, 2))
                print(f"| {r['ride']} | {r['turn']} | {r['side']} | {r['len']:.2f} | {r['end']} | {trip} | {fm(v['lean'][3], 0)} / {fm(v['tT'][3], 0)} / {fm(v['bank'][3], 0)} |")


if __name__ == '__main__':
    main()
