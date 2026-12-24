"""count.py <file> ... : the count of `COUNT.md` from `count.ts`'s rows: climbs that rolled over, head up for good, ready to paddle, today against new; then the falls that got worse."""
import json, sys, math
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
tails = [q for q in rows if q['kind'] == 'tail']; climbs = [q for q in rows if q['kind'] == 'climb']
for q in tails: q['held'] = None if q['held'] is None or q['headUp'] is None else max(q['held'], q['headUp'])  # ready: on for 2 s and the head up for good
twins = [q['same'] for q in rows if q['kind'] == 'twin']; print('twins alike', sum(twins), 'of', len(twins))
falls = [q['fall'] for q in rows if q['kind'] == 'fall']
print('falls', len(falls), {w: sum(f.startswith(w) for f in falls) for w in ('medium', 'big')}, 'copies', len(tails), 'files finished', sum(q['kind'] == 'done' for q in rows), 'of', len(sys.argv) - 1)
def rank(v, share):  # the value that `share` of the falls do not pass (nearest rank)
    v = sorted(v); return v[max(0, math.ceil(share * len(v)) - 1)]
def line(name, T, C):
    if not T: return
    n, over = len(C), sum(c['over'] for c in C); out = [name.ljust(24), f'falls {len(T)}', f'over {over}/{n} ({100*over/max(n,1):.0f} %)', f"falls with one {len({c['fall'] for c in C if c['over']})}"]
    for k, label in (('headUp', 'head up'), ('held', 'ready')):
        v = [20 if q[k] is None else q[k] for q in T]; out.append(f'{label} middle {rank(v,.5):.2f} worst tenth {rank(v,.9):.2f} mean {sum(v)/len(v):.2f} never {sum(q[k] is None for q in T)}')
    d = sorted(q['tail'] for q in T if q['tail'] is not None); out.append(f'tail deepest, middle {rank(d,.5):.2f} worst tenth {rank(d,.9):.2f}' if d else ''); print(' | '.join(out))
full = {q['fall'] for q in tails if sum(p['fall'] == q['fall'] for p in tails) == 4}
for swim in (False, True):
    print('\nget-up key and swim key' if swim else '\nget-up key alone')
    for part in ('', 'medium', 'big'):
        for arm in ('today', 'new'):
            f = lambda q: q['arm'] == arm and q['swim'] == swim and q['fall'].startswith(part) and q['fall'] in full
            line(f'{part or "all"} {arm}', [q for q in tails if f(q)], [q for q in climbs if f(q)])
    by = {(q['fall'], q['arm']): q for q in tails if q['swim'] == swim}
    val = lambda q, k: 20 if q[k] is None else q[k]
    better = worse = 0
    for fall in sorted(full):
        a, b = by[fall, 'today'], by[fall, 'new']; d = val(b, 'held') - val(a, 'held'); better += d < -0.05; worse += d > 0.05
        if d > 1 or b['over'] > a['over']: print(f"  worse: {fall}: ready {a['held']} -> {b['held']}, head up {a['headUp']} -> {b['headUp']}, rolled over {a['over']} -> {b['over']}")
    print(f'  ready sooner in {better} falls, later in {worse}, of {len(full)}')
