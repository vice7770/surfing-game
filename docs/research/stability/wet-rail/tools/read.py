"""read.py <folder with off/ and on/ (and base/, late/)>: the lines L1 to L7 of REGISTRATION.md from the ride files and the report's own rides.jsonl beside them.
python3 read.py <runs> [same|count|regress|turn|after|swing|speed|chance|who]; every part without a name."""
import glob, json, math, os, sys
from collections import Counter, defaultdict
from statistics import median
R = sys.argv[1]
PARTS = sys.argv[2:] or ['same', 'count', 'regress', 'turn', 'after', 'swing', 'speed', 'chance', 'who']
GROUPS = ('tw-catch', 'tw-ride', 'med', 'big')
STANCES = ('none', 'crouch', 'compress', 'snap')
NAME = dict(none='standing tall', crouch='Crouch', compress='Compress', snap='Snap')
UNTIMED = ('spinUp', 'seconds')
wrap = lambda d: (d + 180) % 360 - 180

def rows(arm):
    """{ride id: its f rows}, the ids the report's."""
    out = {}
    for f in sorted(glob.glob(f'{R}/{arm}/*.jsonl')):
        n = os.path.basename(f)[:-6]
        if n in ('rides',) or n.endswith('twin'): continue
        for l in open(f):
            if not l.startswith('{"kind":"f"'): continue
            d = json.loads(l)
            k = n.replace('_', ':') if n.startswith('tw') else f"{n.replace('_', ':')}:w{d['wave']}:{d['script']}"
            out.setdefault(k, []).append(d)
    return out
def rides(arm):
    f = f'{R}/{arm}/rides.jsonl'
    return {d['id']: d for d in map(json.loads, open(f))} if os.path.exists(f) else {}
side = lambda k: 1 if k.endswith('left') else -1 if k.endswith('right') else 0
stance = lambda k: 'his way' if k.endswith('hisway') else k.split(':')[-2]
def at(F, t):
    """The standing row at tS t (its step), else None."""
    i = round(t * 60) - round(F[0]['tS'] * 60)
    r = F[i] if 0 <= i < len(F) else None
    return r if r and 'b' in r and abs(r['tS'] - t) < 0.009 else None
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
def med(L, n=2): return f'{median(L):+.{n}f}' if L else '-'
def limit(v, fold):
    part = lambda x, a, b: max(0, min(1, (x - a) / (b - a)))
    return min(35 + 5 * part(fold, 0, .195) + 5 * part(fold, .195, .3), 38 + 7 * part(v, 8.5, 10.5))

if 'same' in PARTS and os.path.isdir(f'{R}/base'):
    A, B = rides('base'), rides('off')
    ids = [k for k in A if k.startswith('tw')]
    diff = [(k, [x for x in A[k] if A[k][x] != B[k].get(x)]) for k in ids if A[k] != B[k]]
    print(f'L1 the quick report, 3358c96f6 against this branch with the switch off: {len(ids) - len(diff)} of {len(ids)} rides equal in every field', diff or '')
    same = n = rowdiff = 0
    for f in sorted(glob.glob(f'{R}/base/*.jsonl')):
        if f.endswith('rides.jsonl'): continue
        a, b = ([json.loads(l) for l in open(p)] for p in (f, f.replace('/base/', '/off/')))
        n += 1
        bad = [i for i, (x, y) in enumerate(zip(a, b)) if any(x[q] != y.get(q) for q in x if q not in UNTIMED)] if len(a) == len(b) else ['length']
        same += not bad; rowdiff += len(a)
        if bad: print('   differs', os.path.basename(f), bad[:3], len(a), len(b))
    print(f'   row for row on the fields both write: {same} of {n} files, {rowdiff} rows')

OFF, ON = rides('off'), rides('on')
if 'count' in PARTS:
    print('\nL2 the full report, off -> on')
    print('| group | rides | balance falls | wave | whitewater | last 5 s | lost | saved |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
    def line(n, K):
        c = lambda X, q: sum(X[k]['fell'] and X[k]['cause'] == q for k in K)
        lost = [k for k in K if lasts(OFF[k]) and not lasts(ON[k])]; won = [k for k in K if lasts(ON[k]) and not lasts(OFF[k])]
        print(f'| {n} | {len(K)} | ' + ' | '.join(f'{c(OFF, q)} -> {c(ON, q)}' for q in ('balance', 'wave', 'whitewater')) + f' | {sum(lasts(OFF[k]) for k in K)} -> {sum(lasts(ON[k]) for k in K)} | {len(lost)} | {len(won)} |')
        return lost, won
    both = [k for k in OFF if k in ON]
    print('only in one arm:', [k for k in OFF if k not in ON], [k for k in ON if k not in OFF])
    for g in GROUPS: line(g, [k for k in both if k.startswith(g)])
    lost, won = line('all', both)
    for s in STANCES: line(f'steering, {NAME[s]}', [k for k in both if stance(k) == s and side(k)])
    line('straight', [k for k in both if not side(k)])
    print('lost:', [(k, ON[k]['fellAt'], ON[k]['cause']) for k in lost]); print('saved:', [(k, OFF[k]['fellAt'], OFF[k]['cause']) for k in won])
if 'regress' in PARTS:
    print("\nL3 the rule's regressions, on against off, and the same rule the other way round")
    for n, A, B in (('worse with the switch', OFF, ON), ('better with it', ON, OFF)):
        L = []
        for k, a in A.items():
            b = B.get(k)
            if b is None: continue
            why = []
            if lasts(a) and not lasts(b): why.append(f"lasted, falls at {b['fellAt']:.2f} ({b['cause']})")
            if a['lowest'] is not None and b['lowest'] is not None and b['lowest'] < a['lowest'] - .1: why.append(f"lowest bar {a['lowest']:.3f} -> {b['lowest']:.3f}")
            if a['fell'] and b['fell'] and b['fellAt'] < a['fellAt'] - .25 and b['cause'] == 'balance': why.append(f"falls {a['fellAt']:.2f} -> {b['fellAt']:.2f}")
            if why: L.append((k, why))
        print(f'{n}: {len(L)} rides', dict(Counter(w.split()[0] for _, y in L for w in y)))
        for k, y in L: print('  ', k, '|', '; '.join(y))

need = {'turn', 'after', 'swing', 'speed', 'who'} & set(PARTS)
F = {a: rows(a) for a in ('off', 'on')} if need else {}
pairs = [k for k in F.get('off', {}) if k in F['on']]
steers = [k for k in pairs if side(k)]
if 'turn' in PARTS:
    print('\nL4 the turn since the stick, on less off, deg: the median (pairs; further round, less far)')
    print('| | the way over the ground 1.0 s | 1.5 s | 2.0 s | the nose 1.0 s | 1.5 s | 2.0 s |\n| --- | --- | --- | --- | --- | --- | --- |')
    def turn(n, K):
        out = []
        for q in ('crs', 'hd'):
            for t in (2, 2.5, 3):
                D = []; O = []
                for k in K:
                    a, b = ((at(F[w][k], 1), at(F[w][k], t)) for w in ('off', 'on'))
                    if None in a or None in b: continue
                    x, y = (side(k) * wrap(e[q] - s[q]) for s, e in (a, b)); D.append(y - x); O.append(x)
                out.append(f'{med(O, 1)} {med(D, 1)} ({len(D)}; {sum(d > .5 for d in D)}, {sum(d < -.5 for d in D)})')
        print(f'| {n} | ' + ' | '.join(out) + ' |')
    print('(each cell: with the switch off, then the change)')
    for s in STANCES:
        for w in (0, 1, -1): turn(NAME[s] + {0: '', 1: ', left', -1: ', right'}[w], [k for k in steers if stance(k) == s and w in (0, side(k))])
    turn('all', steers)
if 'after' in PARTS:
    print('\nL5 after the stick is let go (tS 2.0): medians of the pairs that both still stand, off / on')
    for s in STANCES:
        K = [k for k in steers if stance(k) == s]
        print(f'{NAME[s]}\n| s after the let-go | pairs | lean asked | plan | body | board from the level | board from the water | feet, cm | speed | load |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for i in range(-2, 7):
            t = 2 + i / 4; P = [(side(k), at(F['off'][k], t), at(F['on'][k], t)) for k in K]; P = [p for p in P if p[1] and p[2]]
            if not P: continue
            c = lambda q, m=1, sg=True: ' / '.join(f"{median((x[0] if sg else 1) * m * x[w][q] for x in P if x[w].get(q) is not None):.1f}" if any(x[w].get(q) is not None for x in P) else '-' for w in (1, 2))
            print(f"| {i / 4:+.2f} | {len(P)} | {c('as')} | {c('pl')} | {c('b')} | {c('ro')} | {c('rl')} | {c('cp', 100)} | {c('vW', 1, False)} | {c('ld', 1, False)} |")
        past = {}
        both = [k for k in K if at(F['off'][k], 2) and at(F['on'][k], 2)]
        for w in ('off', 'on'):
            past[w] = {}
            for k in both:
                n = m = 0; most = 0
                for r in F[w][k]:
                    if 'b' not in r or not 2 - 1e-6 <= r['tS'] <= 3.5 + 1e-6: continue
                    over = side(k) * r['b'] - limit(r['vW'], r['fd']); most = max(most, side(k) * r['b']); n = n + 1 if over > 0 else 0; m = max(m, n)
                past[w][k] = (m >= 6, most)
        print(f"past what the board holds for 0.1 s: {sum(v[0] for v in past['off'].values())} -> {sum(v[0] for v in past['on'].values())} of {len(both)}; new: {[k for k in both if past['on'][k][0] and not past['off'][k][0]]}")
        if both: print(f"the furthest lean of the body: {median(v[1] for v in past['off'].values()):.1f} -> {median(v[1] for v in past['on'].values()):.1f}, paired {med([past['on'][k][1] - past['off'][k][1] for k in both], 1)}; down within 1.5 s of the let-go: {sum(OFF[k]['fell'] and OFF[k]['fellAt'] <= 3.5 for k in both)} -> {sum(ON[k]['fell'] and ON[k]['fellAt'] <= 3.5 for k in both)}\n")
if 'swing' in PARTS:
    print('\nL6 the swing of the turning rate in deep turns: how many pass 60 deg/s, of how many; the median of their largest')
    BANDS = ((0, 7), (7, 8.5), (8.5, 10), (10, 99))
    for tilt, what in (('ro', 'the board 25 deg over from the level'), ('rl', 'the same from the water')):
        print(f'{what}\n| speed | off | on |\n| --- | --- | --- |')
        T = {}
        for w in ('off', 'on'):
            T[w] = defaultdict(lambda: defaultdict(list))
            for k in steers:
                S = [r for r in F[w][k] if 'b' in r]; end = S[-1]['tS'] - (.25 if F[w][k][-1]['at'] == 0 else 0) if S else 0
                for i, r in enumerate(S):
                    if r['tS'] < 1 - 1e-6 or r['tS'] > end + 1e-6 or abs(r[tilt]) < 25: continue
                    near = [q['yaw'] for q in S[max(0, i - 15):i + 16]]; s = abs(r['yaw'] - sum(near) / len(near))
                    T[w]['all'][k].append(s); T[w][next(b for b in BANDS if b[0] <= r['vW'] < b[1])][k].append(s)
        for b in ('all', *BANDS):
            c = []
            for w in ('off', 'on'):
                D = [max(v) for v in T[w][b].values() if len(v) >= 15]; c.append(f'{sum(d > 60 for d in D)} of {len(D)}; {median(D):.0f}' if D else '0 of 0')
            print(f"| {b if b == 'all' else f'{b[0]} to {b[1]} m/s'} | {c[0]} | {c[1]} |")
        for w in ('off', 'on'): print(f'over 60 with the switch {w}:', [(k, round(max(v)), [f'{b[0]}-{b[1]} m/s' for b in BANDS if len(T[w][b].get(k, [])) >= 15 and max(T[w][b][k]) > 60]) for k, v in T[w]['all'].items() if len(v) >= 15 and max(v) > 60])
if 'speed' in PARTS:
    print('\nL7 the speed through the water, on less off, m/s: the median (pairs)')
    for s in STANCES:
        out = []
        for t in (3, 4):
            P = [(at(F['off'][k], t), at(F['on'][k], t)) for k in steers if stance(k) == s]; P = [(a['vW'], b['vW']) for a, b in P if a and b]
            out.append(f'{t - 2} s after the turn {median(a for a, _ in P):.2f} {med([b - a for a, b in P])} ({len(P)})' if P else f'{t - 2} s: none')
        print(f'{NAME[s]}: ' + ', '.join(out))
    K = [k for k in pairs if not side(k)]
    for g in GROUPS:
        out = []
        for t in (2, 3, 4, 5):
            P = [(at(F['off'][k], t), at(F['on'][k], t)) for k in K if k.startswith(g)]; P = [b['vW'] - a['vW'] for a, b in P if a and b]
            if P: out.append(f'{t} s {med(P)} ({len(P)}; {min(P):+.2f} to {max(P):+.2f})')
        print(f'straight, {g}: ' + ', '.join(out))
if 'chance' in PARTS and os.path.isdir(f'{R}/late'):
    L = rides('late')
    print('\nThe control: the switch off and the stick one frame later')
    for g in ('med', 'big'):
        K = [k for k in OFF if k.startswith(g) and k in L]; S = [k for k in K if side(k)]
        if not K: continue
        c = lambda X: sum(X[k]['fell'] and X[k]['cause'] == 'balance' for k in S)
        print(f"{g}: {len(S)} steering rides, balance falls {c(OFF)} -> {c(L)}; last {sum(lasts(OFF[k]) for k in S)} -> {sum(lasts(L[k]) for k in S)}; lost {[(k, L[k]['fellAt'], L[k]['cause']) for k in S if lasts(OFF[k]) and not lasts(L[k])]}, saved {[k for k in S if lasts(L[k]) and not lasts(OFF[k])]}; 0.25 s or more sooner {sum(bool(OFF[k]['fell'] and L[k]['fell'] and L[k]['fellAt'] < OFF[k]['fellAt'] - .25 and L[k]['cause'] == 'balance') for k in S)}, later {sum(bool(OFF[k]['fell'] and L[k]['fell'] and OFF[k]['fellAt'] < L[k]['fellAt'] - .25) for k in S)}; lowest bar down by over 0.1 {sum(L[k]['lowest'] < OFF[k]['lowest'] - .1 for k in S)}, up {sum(OFF[k]['lowest'] < L[k]['lowest'] - .1 for k in S)}; straight rides that differ {sum(OFF[k] != L[k] for k in K if not side(k))}")

if 'who' in PARTS:
    # Not registered: read after the lines, to find out why. The balance in command = the mean of `sh` (the share of `waterPicture=face`) from tS 1.25 to 2.5 or the fall, with the switch off, 0.5 or more.
    print('\nWho has the command in the turn, and how fast the board is as the stick starts (tS 1.0); steering rides, off -> on')
    def cmd(k):
        L = [r['sh'] or 0 for r in F['off'][k] if 'b' in r and 1.25 - 1e-6 <= r['tS'] <= 2.5 + 1e-6]
        return None if not L else sum(L) / len(L) >= .5
    def speed(k): r = at(F['off'][k], 1); return r and r['vW']
    print('| | rides | balance falls | last 5 s | lost | saved | nose 1.5 s after the stick | body past the asked in the second after the let-go |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
    def past(w, k):
        L = [side(k) * (r['b'] - r['as']) for r in F[w][k] if 'b' in r and 2 - 1e-6 <= r['tS'] <= 3 + 1e-6]
        return max(L) if L else None
    def one(n, K):
        if not K: return
        c = lambda X: sum(X[k]['fell'] and X[k]['cause'] == 'balance' for k in K); D = []; P = []
        for k in K:
            a, b = ((at(F[w][k], 1), at(F[w][k], 2.5)) for w in ('off', 'on'))
            if None not in a and None not in b: x, y = (side(k) * wrap(e['hd'] - s['hd']) for s, e in (a, b)); D.append(y - x)
            x, y = past('off', k), past('on', k)
            if x is not None and y is not None: P.append((x, y))
        print(f"| {n} | {len(K)} | {c(OFF)} -> {c(ON)} | {sum(lasts(OFF[k]) for k in K)} -> {sum(lasts(ON[k]) for k in K)} | {sum(lasts(OFF[k]) and not lasts(ON[k]) for k in K)} | {sum(lasts(ON[k]) and not lasts(OFF[k]) for k in K)} | {med(D, 1)} ({len(D)}) | {median(x for x, _ in P):.0f} -> {median(y for _, y in P):.0f} |" if P else f'| {n} | {len(K)} | {c(OFF)} -> {c(ON)} | | | | | |')
    G = [k for k in steers if k in OFF and k in ON]
    for n, f in (('the new balance', lambda k: cmd(k) is True), ("today's older one", lambda k: cmd(k) is False), ('neither: down before the turn', lambda k: cmd(k) is None)):
        one(n, [k for k in G if f(k)])
        for s in STANCES: one(f'- {NAME[s]}', [k for k in G if f(k) and stance(k) == s])
    for n, a, b in (('under 5.5 m/s', 0, 5.5), ('5.5 to 7', 5.5, 7), ('7 to 9', 7, 9), ('over 9', 9, 99)):
        one(n, [k for k in G if speed(k) is not None and a <= speed(k) < b])
