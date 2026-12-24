"""count.py [rest] [arms=today,board] <file> ... : the count of `COUNT.md` from `count.ts`'s rows, the first arm against each other, by fall and by wave: climbs that rolled over, head up for good, ready to paddle, where the time goes; then the falls that got worse."""
import json, sys, math
from collections import defaultdict
args = sys.argv[1:]; REST = args[0] == 'rest'; args = args[REST:]; ARMS = 'today,board'.split(',')
if args[0].startswith('arms='): ARMS = args.pop(0)[5:].split(',')
rows = []; files = args
for f in files:
    for l in open(f):
        if l.endswith('}\n'): rows.append({**json.loads(l), 'file': f})
control = {q['file']: q for q in rows if q['kind'] == 'control'}
falls = {q['fall']: q for q in rows if q['kind'] == 'fall'}
climbs = defaultdict(list)
for q in rows:
    if q['kind'] == 'climb': climbs[q['fall'], q['arm'], q['swim']].append(q)
tails = {(q['fall'], q['arm'], q['swim']): q for q in rows if q['kind'] == 'tail'}
for q in tails.values(): q['ready'] = None if q['held'] is None or q['headUp'] is None else max(q['held'], q['headUp'])
PLAN = {(115, -215), (95, -215), (80, -195)}  # the sample of `COUNT.md`: these places, these styles; `rest` as the first word: the other falls instead
def planned(f): at = control[falls[f]['file']]['starts'][int(falls[f]['start'])]; return (at['x'], at['z']) in PLAN and f.split()[-1] in ('along', 'left')
full = [f for f in falls if planned(f) != REST and all((f, a, s) in tails for a in ARMS for s in (False, True))]
# The wave: when it was seen, less the time it needs from the 'today' start's line (z -215) to this start's, at 8 m/s; 4 s apart at most.
wave = {}
for file in files:
    ours = sorted((falls[f]['placed'] - (control[file]['starts'][int(falls[f]['start'])]['z'] + 215) / 8, f) for f in full if falls[f]['file'] == file); first = None; n = 0
    for t, f in ours:
        if first is None or t - first > 4: first = t; n += 1
        wave[f] = (control[file]['swell'], control[file]['seed'], n)
twins = [q['same'] for q in rows if q['kind'] == 'twin']
print(f"falls {len(full)} seen to their end, of {len(falls)}; waves {len(set(wave.values()))}; by swell", {w: (sum(wave[f][0] == w for f in full), len({v for v in wave.values() if v[0] == w})) for w in ('medium', 'big')}, '(falls, waves)')
print('twins alike', sum(twins), 'of', len(twins), '| files finished', sum(q['kind'] == 'done' for q in rows), 'of', len(files))
def rank(v, share): v = sorted(v); return v[max(0, math.ceil(share * len(v)) - 1)] if v else float('nan')  # nearest rank
val = lambda q, k: 20 if q[k] is None else q[k]
def three(v): return f'{rank(v,.5):5.2f} {rank(v,.9):5.2f} {max(v, default=float("nan")):5.2f}'
def bywave(fs, get):
    g = defaultdict(list)
    for f in fs: g[wave[f]].append(get(f))
    return {w: sum(v) / len(v) for w, v in g.items()}
for swim in (False, True):
    print('\n== ' + ('get-up key and swim key' if swim else 'get-up key alone') + ' == (times: middle, worst tenth, worst; never = 20)')
    for part in ('all', 'medium', 'big'):
        fs = [f for f in full if part == 'all' or wave[f][0] == part]
        for arm in ARMS:
            C = [c for f in fs for c in climbs[f, arm, swim]]; over = [c for c in C if c['over']]; T = {f: tails[f, arm, swim] for f in fs}
            print(f"{part:7}{arm:6} over {len(over):3}/{len(C):3} climbs, in {len({c['fall'] for c in over}):2} falls, {len({wave[c['fall']] for c in over}):2} waves | head up {three([val(q,'headUp') for q in T.values()])} never {sum(q['headUp'] is None for q in T.values())} | ready {three([val(q,'ready') for q in T.values()])} never {sum(q['ready'] is None for q in T.values())}"
                  f" | by wave: head up {three(list(bywave(fs, lambda f: val(T[f],'headUp')).values()))}, ready {three(list(bywave(fs, lambda f: val(T[f],'ready')).values()))}")
    for arm in ARMS:
        S = defaultdict(list)
        for f in full:
            q = tails[f, arm, swim]; C = climbs[f, arm, swim]; good = next((c for c in C if c['lie'] is not None and c['lie'] == q['held']), None)
            if q['ready'] is None or not good: continue
            hands = q['hands'] if q['hands'] is not None and q['hands'] <= C[0]['t'] else C[0]['t']
            for k, v in (('swim', hands), ('hands to climb', C[0]['t'] - hands), ('failed climbs', good['t'] - C[0]['t']), ('climb', good['lie'] - good['t']), ('lying', q['ready'] - good['lie']), ('ready', q['ready'])): S[k].append(v)
        slow = sorted(range(len(S['ready'])), key=lambda i: S['ready'][i])[-max(1, math.ceil(len(S['ready']) / 10)):]
        print(f"  {arm:6} parts, middle/worst tenth/mean/mean of the slowest tenth ({len(S['ready'])} that got ready): " + ', '.join(f"{k} {rank(v,.5):.2f}/{rank(v,.9):.2f}/{sum(v)/max(1,len(v)):.2f}/{sum(v[i] for i in slow)/len(slow):.2f}" for k, v in S.items() if v))
    for arm in ARMS[1:]:
        for k in ('headUp', 'ready'):
            d = {f: val(tails[f, arm, swim], k) - val(tails[f, ARMS[0], swim], k) for f in full}; w = bywave(full, lambda f: d[f])
            print(f"  {arm} against {ARMS[0]}, {k}: sooner in {sum(x < -.05 for x in d.values())} falls, later in {sum(x > .05 for x in d.values())}, of {len(d)}; sooner in {sum(x < -.05 for x in w.values())} waves, later in {sum(x > .05 for x in w.values())}, of {len(w)}; mean change {sum(d.values())/max(1,len(d)):+.2f} s a fall, {sum(w.values())/max(1,len(w)):+.2f} s a wave")
        for f in sorted(full):
            a, b = tails[f, ARMS[0], swim], tails[f, arm, swim]
            if val(b, 'ready') - val(a, 'ready') > 1 or b['over'] > a['over']: print(f"    worse with {arm}: {f} (wave {wave[f]}): ready {a['ready']} -> {b['ready']}, head up {a['headUp']} -> {b['headUp']}, rolled over {a['over']} -> {b['over']}")
