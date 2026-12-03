"""Coordinator's own reading of 3.8o (the reverse turn), independent of the builder's tools.
1. The reversal against the release: each `<stance>:rev` ride (left first) against 3.8l's `<stance>:left` ride on the same seed
   and wave (b2 and b1, braced): the first tS at which any field of the o row differs (all but `want`, the stick's own echo), minus REL; and the same against 3.8o's own
   `compress:left` control on the same wave.
2. Compress's response after REL (b1 and b2, braced, rev and revR pooled, the sign of the first turn taken out): the first
   time the yaw rate (from hdg, 1/60 s rows, a 0.05 s centred difference) crosses zero; the bank and the rail crossing zero; the
   heading at REL + 1.0 against REL (old way +); the largest old-way heading gain after REL. Medians with counts; a ride counts
   only while it is up (o rows end at the fall)."""
import json, os, statistics as st
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
wrap = lambda d: (d + 180) % 360 - 180
def orows(path, want):
    out = {}
    for line in open(path):
        if not line.startswith('{"kind":"o"'): continue
        d = json.loads(line)
        if 'rid' in d or d['script'] not in want: continue
        out.setdefault((d['script'], d['wave']), []).append(d)
    for k in out: out[k].sort(key=lambda x: x['tS'])
    return out
def rel_of(path):
    for line in open(path):
        if line.startswith('{"kind":"control"'):
            d = json.loads(line); return d['turnAt'] + d['turnFor']
med = lambda xs: st.median(xs) if xs else float('nan')
print('== 1. the reversal against the release (first differing o row, minus REL)')
for bench in ('b2', 'b1'):
    for stance in ('compress', 'none', 'crouch'):
        d8l, dctl = [], []
        for s in (1, 2, 3):
            p_o = f'{S}/38o/runs/{bench}/braced/big_s{s}.jsonl'; p_l = f'{S}/38l/runs/{bench}/braced/big_s{s}.jsonl'
            if not (os.path.exists(p_o) and os.path.exists(p_l)): continue
            rel = rel_of(p_o)
            R = orows(p_o, {f'{stance}:rev', 'compress:left'}); L = orows(p_l, {f'{stance}:left'})
            for (sc, w), rows in R.items():
                if sc != f'{stance}:rev': continue
                for other, sink in ((L.get((f'{stance}:left', w)), d8l), (R.get(('compress:left', w)) if stance == 'compress' else None, dctl)):
                    if not other: continue
                    B = {round(x['tS'], 4): x for x in other}
                    first = None
                    for x in rows:
                        y = B.get(round(x['tS'], 4))
                        if y is None: break
                        if any(x[k] != y[k] for k in x if k in y and k not in ('script', 'want')):
                            first = x['tS']; break
                    if first is not None: sink.append(first - rel)
        print(f'  {bench} {stance:8s}: vs 3.8l release {med(d8l):.3f} s (n {len(d8l)}; min {min(d8l) if d8l else float("nan"):.3f})' + (f' | vs own compress:left {med(dctl):.3f} s (n {len(dctl)})' if dctl else ''))
print('== 2. Compress after REL (rev and revR pooled; old way +)')
for bench in ('b1', 'b2'):
    for arm in ('braced', 'dry'):
        yaw0, bank0, rail0, h10, oldmax = [], [], [], [], []
        for s in (1, 2, 3):
            p = f'{S}/38o/runs/{bench}/{arm}/big_s{s}.jsonl'
            if not os.path.exists(p): continue
            rel = rel_of(p)
            R = orows(p, {'compress:rev', 'compress:revR'})
            for (sc, w), rows in R.items():
                sgn = 1 if sc == 'compress:rev' else -1   # rev turns left first (+), revR right first
                t = [x['tS'] for x in rows]
                if not rows or rows[-1]['tS'] < rel + 0.1: continue
                h = {round(x['tS'], 4): x['hdg'] for x in rows}
                def H(tt):
                    k = min(h, key=lambda q: abs(q - tt)); return sgn * wrap(h[k] - h[min(h, key=lambda q: abs(q - rel))]) if abs(k - tt) < 0.02 else None
                after = [x for x in rows if x['tS'] >= rel]
                # yaw rate sign: old way positive; first time it goes <= 0
                yr = None
                for i in range(3, len(after) - 3):
                    a, b = H(after[i - 3]['tS']), H(after[i + 3]['tS'])
                    if a is not None and b is not None and b - a <= 0: yr = after[i]['tS'] - rel; break
                if yr is not None: yaw0.append(yr)
                b0 = next((x['tS'] - rel for x in after if sgn * x['bank'] <= 0), None)
                r0 = next((x['tS'] - rel for x in after if sgn * x['rail'] <= 0), None)
                if b0 is not None: bank0.append(b0)
                if r0 is not None: rail0.append(r0)
                v = H(rel + 1.0)
                if v is not None: h10.append(v)
                hs = [H(x['tS']) for x in after if x['tS'] <= rel + 1.5]
                hs = [q for q in hs if q is not None]
                if hs: oldmax.append(max(hs))
        print(f'  {bench} {arm:6s}: yaw rate crosses zero {med(yaw0):.2f} s (n {len(yaw0)}) | bank 0 {med(bank0):.2f} (n {len(bank0)}) | rail 0 {med(rail0):.2f} (n {len(rail0)}) | heading at +1.0 {med(h10):+.1f} deg old way (n {len(h10)}) | most old way {med(oldmax):+.1f} deg')
