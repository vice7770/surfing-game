"""Which warning tells of a fall in time: python3 warn.py [arms=<regular expression>] <waves.jsonl or hands.jsonl with ROWS=1> …
From the moment the stick goes out to the end of the ride, 60 times a second:
  ratio now     lean / atan(v2 / (4.5 m g)), v through the water (taken only from 10 deg of lean on)
  ratio soon    the same with the speed half a second ahead, told from how it changed in the last 0.2 s
  ratio, known  the same with the speed the board really had half a second later: no game can show it, it is the best any foretelling of the speed could do
  reserve       the balance's own reserve, the HUD's bar
A signal warns while it stands past its mark. A fall is WARNED when the last stretch of warning began 0.3 s or more before it (lead = how long before; a gap under 0.1 s is no gap). A FALSE ALARM is a
stretch of 0.1 s or more in a ride that did not fall, over before the record ends; one still going on when the record ends is OPEN (nobody knows what comes) and such a ride is left out. Rides of one wave are not separate cases: shares are taken a wave at a time and then over the waves that have such rides."""
import json, math, re, statistics as st, sys
G, STEP = 9.81, 1 / 60
arms = re.compile(next((a[5:] for a in sys.argv if a.startswith('arms=')), '.')); sets = {}
curve = lambda v: max(1., math.degrees(math.atan(max(0, v) ** 2 / 4.5 / G)))
for f in (a for a in sys.argv[1:] if not a.startswith('arms=')):
    c = None
    for l in open(f):
        r = json.loads(l)
        if r.get('kind') == 'sea': c = {k: i for i, k in enumerate(r['columns'])}; where = r['swell']; seed = r['seed']; continue
        if not r.get('rows') or (c and (r.get('kind') != 'ride' or not arms.search(r['name']))): continue
        if c: rows = [(q[0], abs(q[c['lean']]), q[c['through']], q[c['reserve']]) for q in r['rows'] if q[0] >= .85]; wave = (seed, r['wave']); fell = r['fell'] is not None
        else: rows = [(q[0], abs(q[1]), q[2], q[3]) for q in r['rows']]; wave = (r['speed'], r['out']); fell = r['fell']; where = 'level'
        if len(rows) < 30: continue
        v = [q[2] for q in rows]; n = len(rows); sig = {'ratio now': [], 'ratio soon': [], 'ratio, known': [], 'reserve': []}
        for i, (t, lean, now, reserve) in enumerate(rows):
            j = max(0, i - 12); soon = now + (now - v[j]) / max(1, i - j) * 30 if i else now
            for k, x in (('ratio now', now), ('ratio soon', soon), ('ratio, known', v[i + 30] if i + 30 < n else soon)): sig[k].append(lean / curve(x) if lean >= 10 else 0)
            sig['reserve'].append(reserve)
        sets.setdefault(where, []).append((wave, fell, sig))
def stretch(on):
    """The warned stretches [from, to), gaps under 0.1 s closed."""
    out = []
    for i, x in enumerate(on):
        if x and out and i - out[-1][1] < 6: out[-1][1] = i + 1
        elif x: out.append([i, i + 1])
    return out
def share(cases):
    by = {}
    for w, x in cases: by.setdefault(w, []).append(x)
    return 100 * sum(sum(x) / len(x) for x in by.values()) / len(by) if by else float('nan')
def judge(rides, warns):
    fell, false, leads, unknown = [], [], [], 0
    for wave, down, sig in rides:
        on = warns(sig); s = stretch(on); n = len(on)
        if down:
            lead = (n - s[-1][0]) * STEP if s and n - s[-1][1] < 6 else 0
            fell.append((wave, lead >= .3)); leads.append(lead)
        elif any(b - a >= 6 and n - b >= 6 for a, b in s): false.append((wave, True))
        elif any(b - a >= 6 for a, b in s): unknown += 1
        else: false.append((wave, False))
    return share(fell), st.median(leads) if leads else 0, share(false), unknown
RULES = [(f'{k} over {m:g}', lambda s, k=k, m=m: [x > m for x in s[k]]) for k in ('ratio now', 'ratio soon', 'ratio, known') for m in (.8, .9, 1, 1.1, 1.2)]
RULES += [(f'reserve under {m:g}', lambda s, m=m: [x < m for x in s['reserve']]) for m in (.2, .3, .4)]
RULES += [(f'ratio {w} over {m:g} or reserve under {q:g}', lambda s, w=w, m=m, q=q: [a > m or b < q for a, b in zip(s['ratio ' + w], s['reserve'])]) for w in ('now', 'soon') for m in (1, 1.1) for q in (.2, .3)]
names = [x for x in ('level', 'medium', 'big') if x in sets]
if __name__ == '__main__':
    print('| Warning | ' + ' | '.join(f"{x}: falls warned 0.3 s ahead (middle lead) | {x}: false alarms (open)" for x in names) + ' |\n|---|' + '---|---|' * len(names))
    for name, warns in RULES:
        out = [judge(sets[x], warns) for x in names]
        print(f'| {name} | ' + ' | '.join(f'{a:.0f} % ({l:.2f} s) | {b:.0f} % ({u})' for a, l, b, u in out) + ' |')
    for x in names:
        r = sets[x]; print(f"\n{x}: {len(r)} rides, {sum(d for _, d, _ in r)} fell, {len({w for w, *_ in r})} waves (level: speeds x sticks), falls on {len({w for w, d, _ in r if d})}")
        for k in ('ratio now', 'ratio soon'):
            top = sorted(max(s[k][:-30]) for _, d, s in r if not d)
            if top: print(f"  {k}, the most a ride went through without falling (to 0.5 s before the record ends): half of them {top[len(top) // 2]:.2f}, nine of ten {top[int(.9 * (len(top) - 1))]:.2f}, the most {top[-1]:.2f}")
        low = sorted(min(s['reserve']) for _, d, s in r if not d)
        if low: print(f"  reserve, the least without falling: half {low[len(low) // 2]:.2f}, one of ten {low[int(.1 * (len(low) - 1))]:.2f}, the least {low[0]:.2f}")
