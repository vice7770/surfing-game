"""Coordinator's spot-check of the design memo (b1, A0 and A2, Compress left/right turns, seeds 1-3).
(1) balance-fall timing per tS bin from rides.jsonl (stood, cause balance), and the S1-style count (fellAt < 5);
(2) the o rows at +0.5 s after the stick (tS 1.5): the ask and the body's lean toward the steer; max |uA|/0.25 and |uT|/100
through +0.5 s; min f.res through +0.5 s - medians over turns attached through +0.5 s."""
import json, os, sys, statistics as st, collections
runs = sys.argv[1]
def rides(v):
    return [json.loads(l) for l in open(os.path.join(runs, 'b1', v, 'rides.jsonl'))]
bins = [(0, 1.0), (1.0, 1.5), (1.5, 2.0), (2.0, 2.5), (2.5, 3.5), (3.5, 99)]
for v in ('A0', 'A2'):
    R = [r for r in rides(v) if r['id'].split(':')[-2:] in (['compress', 'left'], ['compress', 'right']) and r.get('stood')]
    bal = [r for r in R if r.get('fell') and r.get('cause') == 'balance']
    c = [sum(1 for r in bal if lo <= r['fellAt'] < hi) for lo, hi in bins]
    print(v, 'compress turns stood', len(R), '| balance falls', len(bal), '| within 5 s', sum(1 for r in bal if r['fellAt'] < 5), '| by bin', c,
          '| causes', dict(collections.Counter(r.get('cause') for r in R if r.get('fell'))))
def orows(v):
    out = collections.defaultdict(dict); res = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(os.path.join(runs, 'b1', v, f'big_s{s}.jsonl')):
            if '"script":"compress:left"' not in l and '"script":"compress:right"' not in l: continue
            r = json.loads(l); k = f"s{s}:w{r['wave']}:{r['script']}"
            if r['kind'] == 'o': out[k][round(r['tS'] * 60)] = r
            elif r['kind'] == 'f': res[k][round(r['tS'] * 60)] = r
    return out, res
for v in ('A0', 'A2'):
    O, F = orows(v)
    ask, bank, ua, ut, rmin = [], [], [], [], []
    for k, rows in O.items():
        sg = 1 if k.endswith('left') else -1
        frames = [rows.get(i) for i in range(60, 91)]
        fr = [F[k].get(i) for i in range(60, 91)]
        if any(x is None for x in frames) or any(x is None or x['ph'] != 'standing' for x in fr): continue
        last = frames[-1]
        if 'ask' not in last or 'bank' not in last: continue
        ask.append(sg * last['ask']); bank.append(sg * last['bank'])
        ua.append(max(abs(x.get('uA', 0)) for x in frames) / 0.25); ut.append(max(abs(x.get('uT', 0)) for x in frames) / 100)
        rmin.append(min(x['res'] for x in fr if x.get('res') is not None))
    q = lambda xs: f"{st.median(xs):.2f}" if xs else '-'
    print(v, 'n', len(ask), '| at +0.5 s ask', q(ask), 'body', q(bank), '| max|uA|/0.25', q(ua), '| max|uT|/100', q(ut), '| min res', q(rmin))
