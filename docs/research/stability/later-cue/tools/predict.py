"""3.9y §4.4: the predictions, from 3.9x's rows only (extracted by extract.py), before any 3.9y row.

For each `hisway` wave with a cue and each X (4.0, 4.4, 5.0 m/s), from the twin's `tx` rows (3.5u's method, without the
window, which the rows do not carry): t_X, the first twin row at or after the cue (the twin's own `cue`, which equals
every rider's on the wave, 3.9x R2) with vW >= X while attached; the predicted stand t_X + 1/60 + 1.2 s; the twin's vW
there (the row nearest within half a step) and whether it is attached. No t_X, or a predicted stand past the bench's 20 s
trial, is a predicted no stand. The "speeding up" control: the first row at or after the cue whose vW less the vW 0.3 s
before (nearest row within half a step) is >= 1.08 x 0.3 m/s.
A predicted stand's outcome is read from 3.9x's fall rate by the speed at the stand (README §4.2, `hisway`): under 4 m/s
16/17, 4-5 m/s 6/37, 5 or more 0/55; a predicted stand under 3 m/s counts as a fall (6/6 in 3.9x).
Usage: python3 -I predict.py <extract dir> <out .md> [seeds 1-20]
"""
import json, sys, statistics as stt

xdir, out = sys.argv[1], sys.argv[2]
seeds = [int(s) for s in sys.argv[3:]] or list(range(1, 21))
HALF = 1 / 120 + 1e-9
XS = (4.0, 4.4, 5.0)
RATE = lambda v: 1.0 if v < 3 else 16 / 17 if v < 4 else 6 / 37 if v < 5 else 0.0
TRIAL = 20.0


def near(rows, t):
    b = min(rows, key=lambda d: abs(d['t'] - t), default=None)
    return b if b is not None and abs(b['t'] - t) <= HALF else None


def a0_outcome(s):
    if s is None or s.get('stand') is None:
        return 'none'
    f = s.get('fellAfterStand')
    return 'last8' if f is None else 'fell2-8' if f >= 2.0 else 'fell<2'


waves = []
for seed in seeds:
    d = json.load(open(f'{xdir}/s{seed}.json'))
    summ = {(x['wave'], x['script']): x for x in d['summary']}
    tx = {}
    for x in d['tx']:
        tx.setdefault(x['wave'], []).append(x)
    for (w, sc), s in sorted(summ.items()):
        if sc != 'hisway':
            continue
        tw = summ.get((w, 'twin'))
        cue = s.get('cue')
        st = d['steps'].get(f'{w}|hisway', {})
        rec = {'seed': seed, 'wave': w, 'cue': cue, 'a0': a0_outcome(s), 'a0stand': s.get('stand'),
               'a0v': (st.get('s0') or {}).get('vW'), 'twinCue': tw.get('cue') if tw else None}
        rows = sorted(tx.get(w, []), key=lambda x: x['t'])
        if cue is None:
            rec['pred'] = {str(X): {'tX': None, 'stand': None, 'v': None, 'at': None, 'out': 'none'} for X in XS}
            waves.append(rec)
            continue
        after = [x for x in rows if x['t'] >= cue - HALF]
        pred = {}
        for X in XS:
            hit = next((x for x in after if x['at'] == 1 and x['vW'] >= X), None)
            if hit is None:
                pred[str(X)] = {'tX': None, 'stand': None, 'v': None, 'at': None, 'out': 'none'}
                continue
            ts = hit['t'] + 1 / 60 + 1.2
            n = near(rows, ts)
            if ts > TRIAL:
                pred[str(X)] = {'tX': hit['t'], 'stand': ts, 'v': None, 'at': None, 'out': 'none'}
                continue
            pred[str(X)] = {'tX': hit['t'], 'stand': ts, 'v': n['vW'] if n else None, 'at': n['at'] if n else None,
                            'out': 'stand'}
        acc = None
        for x in after:
            b = near(rows, x['t'] - 0.3)
            if b is not None and (x['vW'] - b['vW']) / 0.3 >= 1.08:
                acc = x['t']
                break
        rec['pred'] = pred
        rec['accAt'] = acc
        n0 = near(rows, cue)
        rec['twinAtCue'] = n0['vW'] if n0 else None
        waves.append(rec)

L = []
p = L.append
a0c = {}
for w in waves:
    a0c[w['a0']] = a0c.get(w['a0'], 0) + 1
p(f'# 3.9y predictions from 3.9x rows only (seeds {seeds[0]}-{seeds[-1]}, `hisway`, {len(waves)} waves)\n')
p(f"A0 (3.9x `hisway`) outcomes: lasted to 8 s {a0c.get('last8', 0)}, fell 2-8 s {a0c.get('fell2-8', 0)}, "
  f"fell before 2 s {a0c.get('fell<2', 0)}, no stand {a0c.get('none', 0)}. Waves with a cue: {sum(w['cue'] is not None for w in waves)}.\n")
p('| X | waves predicted to stand | predicted no stand among A0 stands: lasting (of which 4-5 m/s at A0) / fell <2 s | '
  'median predicted delay vs A0 stand (s) [range] | twin vW at predicted stand, median [range] | predicted stand speed band <3/3-4/4-5/>=5 | '
  'predicted falls <2 s (by 3.9x band rates) | twin detached at predicted stand |')
p('| --- | --- | --- | --- | --- | --- | --- | --- |')
summary = {}
for X in XS:
    k = str(X)
    st = [w for w in waves if w['pred'][k]['out'] == 'stand']
    lostL = [w for w in waves if w['a0'] in ('last8', 'fell2-8') and w['pred'][k]['out'] == 'none']
    lostL45 = [w for w in lostL if w['a0v'] is not None and 4 <= w['a0v'] < 5]
    lostF = [w for w in waves if w['a0'] == 'fell<2' and w['pred'][k]['out'] == 'none']
    dl = [w['pred'][k]['stand'] - w['a0stand'] for w in st if w['a0stand'] is not None]
    vs = [w['pred'][k]['v'] for w in st if w['pred'][k]['v'] is not None]
    band = [sum(1 for v in vs if v < 3), sum(1 for v in vs if 3 <= v < 4), sum(1 for v in vs if 4 <= v < 5), sum(1 for v in vs if v >= 5)]
    ef = sum(RATE(v) for v in vs)
    det = sum(1 for w in st if w['pred'][k]['at'] == 0)
    nov = sum(1 for w in st if w['pred'][k]['v'] is None)
    med = lambda a: f'{stt.median(a):.2f} [{min(a):.2f}, {max(a):.2f}]' if a else '-'
    p(f'| {X} | {len(st)} | {len(lostL)} ({len(lostL45)}) / {len(lostF)} | {med(dl)} | {med(vs)} | {"/".join(map(str, band))} | {ef:.1f} | {det} (no twin row: {nov}) |')
    summary[k] = {'stand': len(st), 'lostLasting': [f"s{w['seed']}w{w['wave']}" for w in lostL], 'lostLasting45': len(lostL45),
                  'fallToNone': [f"s{w['seed']}w{w['wave']}" for w in lostF], 'expectedFalls': round(ef, 1), 'band': band}
p('')
for X in XS:
    k = str(X)
    p(f"- **X = {X}:** A0 lasting stands predicted lost to no stand: {', '.join(summary[k]['lostLasting']) or 'none'}; "
      f"A0 falls before 2 s predicted to become no stand: {', '.join(summary[k]['fallToNone']) or 'none'}.")
accn = [w for w in waves if w.get('accAt') is not None]
p(f"\n**The speeding-up control (prediction only):** the twin meets +1.08 m/s^2 over 0.3 s at or after the cue on {len(accn)} of "
  f"{sum(w['cue'] is not None for w in waves)} waves with a cue; on the A0 falls before 2 s {sum(1 for w in accn if w['a0'] == 'fell<2')} of "
  f"{a0c.get('fell<2', 0)}, on the A0 stands that lasted 2 s {sum(1 for w in accn if w['a0'] in ('last8', 'fell2-8'))} of "
  f"{a0c.get('last8', 0) + a0c.get('fell2-8', 0)}. Delay from the cue (median, where met): "
  f"{stt.median([w['accAt'] - w['cue'] for w in accn]):.2f} s.\n" if accn else '\nThe speeding-up control is met on no wave.\n')
p('Per-wave rows: the `.json` beside this file.')
open(out, 'w').write('\n'.join(L) + '\n')
json.dump(waves, open(out.replace('.md', '.json'), 'w'), indent=0)
print('\n'.join(L))
