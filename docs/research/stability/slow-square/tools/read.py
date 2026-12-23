"""read.py <runs> <arm A> <arm B> [count|regress|up|turn|runon|rock|late|sink|hisway]: the lines M2 to M7 of REGISTRATION.md, B against A; every part without a name (sink and hisway were not registered). `<runs>/<arm>/` holds the rides to 8 s,
`<runs>/5/<arm>/` the same rides cut at 5 s (`cut.py`) with the stability report's rides.jsonl beside them.
read.py <runs> same <folder of another build's 5 s rides> [arm=off]: M1, every ride of the report in every field and every row of every file."""
import glob, json, os, sys
from collections import Counter, defaultdict
from statistics import median
GROUPS = ('tw-catch', 'tw-ride', 'med', 'big')
STANCES = ('none', 'crouch', 'compress', 'snap')
NAME = {'none': 'standing tall', 'crouch': 'Crouch', 'compress': 'Compress', 'snap': 'Snap', 'straight': 'straight'}
SIZE = {'med': 'Medium', 'big': 'Big', 'tw': 'the test wave'}
UNTIMED = ('spinUp', 'seconds')
SLOW = 7.5
wrap = lambda d: (d + 180) % 360 - 180
side = lambda k: 1 if k.endswith('left') else -1 if k.endswith('right') else 0
stance = lambda k: k.split(':')[-2] if side(k) else 'straight'
size = lambda k: 'tw' if k.startswith('tw') else k.split(':')[0]
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
med = lambda L, n=1: f'{median(L):+.{n}f}' if L else '-'
def rows(folder):
    """{ride id: its rows}, the ids the report's."""
    out = {}
    for f in sorted(glob.glob(f'{folder}/*.jsonl')):
        n = os.path.basename(f)[:-6]
        if n == 'rides' or n.endswith('twin'): continue
        for l in open(f):
            if not l.startswith('{"kind":"f"'): continue
            try: d = json.loads(l)
            except ValueError: continue
            out.setdefault(n.replace('_', ':') if n.startswith('tw') else f"{n.replace('_', ':')}:w{d['wave']}:{d['script']}", []).append(d)
    return out
def rides(folder):
    f = f'{folder}/rides.jsonl'
    return {d['id']: d for d in map(json.loads, open(f))} if os.path.exists(f) else {}
def at(F, t):
    """The standing row at tS t (its step), else None."""
    i = round(t * 60) - round(F[0]['tS'] * 60)
    r = F[i] if 0 <= i < len(F) else None
    return r if r and 'b' in r and r['at'] and abs(r['tS'] - t) < .009 else None
fell = lambda F: F[-1]['tS'] if not F[-1]['at'] else None
def gone(F):
    """When the surfer has stopped standing whatever the game's fall test says: on a board under 4 m/s, more than 45 deg over or less than 0.3 of the weight on the feet, for 0.1 s; else the fall; else None. Not registered."""
    n = 0
    for r in F:
        if 'b' not in r or not r['at'] or r['tS'] < 2: continue
        n = n + 1 if r['vW'] < 4 and (abs(r['b']) > 45 or r['ld'] < .3) else 0
        if n == 6: return r['tS'] - 5 / 60
    return fell(F)
def turns_back(F, least=8, end=0):
    """How often the lean turns back on a slow board with the stick centred from tS 2.0 on, and the time of such riding, s; the last `end` s before a fall left out.
    A turning point counts once the lean has come `least` deg back from it, if it had gone `least` deg the other way before."""
    stop = (fell(F) or 99) - end; n = t = 0; low = high = None; way = 0
    for r in F:
        if 'b' not in r or not r['at'] or r['tS'] < 2 - 1e-6 or r['tS'] > stop or r['st'] != 0 or r['vW'] >= SLOW: low = high = None; way = 0; continue
        b = r['b']; t += 1 / 60
        if low is None: low = high = b
        low, high = min(low, b), max(high, b)
        if way >= 0 and high - b >= least: n += way > 0; way = -1; low = b
        elif way <= 0 and b - low >= least: n += way < 0; way = 1; high = b
        # Going one way, only that way's extreme counts for the turn back.
        if way > 0: low = b
        if way < 0: high = b
    return n, t

if __name__ == '__main__':
    R = sys.argv[1]
    if sys.argv[2] == 'same':
        O = sys.argv[3]; arm = sys.argv[4] if len(sys.argv) > 4 else 'off'
        A, B = rides(O), rides(f'{R}/5/{arm}')
        diff = [(k, [x for x in A[k] if A[k][x] != B.get(k, {}).get(x)][:4]) for k in A if A[k] != B.get(k)]
        print(f'the report: {len(A) - len(diff)} of {len(A)} rides equal in every field', diff[:5] or '')
        same = n = total = 0; bad = []
        for f in sorted(glob.glob(f'{R}/5/{arm}/*.jsonl')):
            g = f'{O}/{os.path.basename(f)}'
            if f.endswith('rides.jsonl') or not os.path.exists(g): continue
            a, b = ([json.loads(l) for l in open(p)] for p in (g, f)); n += 1; total += len(a)
            wrong = len(a) != len(b) or any(any(x[q] != y.get(q) for q in x if q not in UNTIMED) for x, y in zip(a, b))
            same += not wrong
            if wrong: bad.append((os.path.basename(f), len(a), len(b), next(([q for q in x if q not in UNTIMED and x[q] != y.get(q)][:5] for x, y in zip(a, b) if any(x[q] != y.get(q) for q in x if q not in UNTIMED)), None)))
        print(f'row for row: {same} of {n} files, {total} rows', bad or ''); sys.exit()
    A, B = sys.argv[2:4]; PARTS = sys.argv[4:] or ['count', 'regress', 'up', 'turn', 'runon', 'rock', 'late', 'sink', 'hisway']
    OFF, ON = rides(f'{R}/5/{A}'), rides(f'{R}/5/{B}')
    print(f'{A} -> {B}')
    if 'count' in PARTS:
        print('\nM2 to 5 s\n| group | rides | balance falls | wave | whitewater | last 5 s | lost | saved |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
        both = [k for k in OFF if k in ON]; print('only in one arm:', [k for k in {*OFF} ^ {*ON}])
        def line(n, K):
            c = lambda X, q: sum(X[k]['fell'] and X[k]['cause'] == q for k in K)
            lost = [k for k in K if lasts(OFF[k]) and not lasts(ON[k])]; won = [k for k in K if lasts(ON[k]) and not lasts(OFF[k])]
            print(f'| {n} | {len(K)} | ' + ' | '.join(f'{c(OFF, q)} -> {c(ON, q)}' for q in ('balance', 'wave', 'whitewater')) + f' | {sum(lasts(OFF[k]) for k in K)} -> {sum(lasts(ON[k]) for k in K)} | {len(lost)} | {len(won)} |')
            return lost, won
        for g in GROUPS: line(g, [k for k in both if k.startswith(g)])
        lost, won = line('all', both)
        for s in (*STANCES, 'straight'): line(NAME[s], [k for k in both if stance(k) == s])
        print('lost:', [(k, ON[k]['fellAt'], ON[k]['cause']) for k in lost]); print('saved:', [(k, OFF[k]['fellAt'], OFF[k]['cause']) for k in won])
    if 'regress' in PARTS:
        print("\nM3 the rule's regressions, and the same rule the other way round")
        for n, X, Y in ((f'worse with {B} (each: {A}, then {B})', OFF, ON), (f'better with {B} (each: {B}, then {A})', ON, OFF)):
            L = []
            for k, a in X.items():
                b = Y.get(k); why = []
                if b is None: continue
                if lasts(a) and not lasts(b): why.append(f"lasted, falls at {b['fellAt']:.2f} ({b['cause']})" if b['fell'] else 'lasted, cut short')
                if a['lowest'] is not None and b['lowest'] is not None and b['lowest'] < a['lowest'] - .1: why.append(f"lowest bar {a['lowest']:.3f} -> {b['lowest']:.3f}")
                if a['fell'] and b['fell'] and b['fellAt'] < a['fellAt'] - .25 and b['cause'] == 'balance': why.append(f"falls {a['fellAt']:.2f} -> {b['fellAt']:.2f}")
                if why: L.append((k, why))
            print(f'{n}: {len(L)} rides', dict(Counter(w.split()[0].strip(',') for _, y in L for w in y)))
            for k, y in L: print('  ', k, '|', '; '.join(y))
    if not {'up', 'turn', 'runon', 'rock', 'late', 'sink', 'hisway'} & {*PARTS}: sys.exit()
    F = {a: rows(f'{R}/{a}') for a in (A, B)}; both = [k for k in F[A] if k in F[B]]
    if 'up' in PARTS:
        print('\nM4 still up, s after the stand\n| | rides | 4 | 5 | 6 | 7 | 8 | mean, s, 8 at most | longer / shorter by 0.3 s |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        up = lambda w, k, t: at(F[w][k], t) is not None
        end = lambda w, k: min(8, F[w][k][-1]['tS'])
        def line(n, K):
            if K: print(f'| {n} | {len(K)} | ' + ' | '.join(f'{sum(up(A, k, t) for k in K)} -> {sum(up(B, k, t) for k in K)}' for t in (4, 5, 6, 7, 8)) + f' | {sum(end(A, k) for k in K) / len(K):.2f} -> {sum(end(B, k) for k in K) / len(K):.2f} | {sum(end(B, k) > end(A, k) + .3 for k in K)} / {sum(end(B, k) < end(A, k) - .3 for k in K)} |')
        for z in SIZE:
            line(SIZE[z], [k for k in both if size(k) == z])
            for s in (*STANCES, 'straight'): line(f'- {NAME[s]}', [k for k in both if size(k) == z and stance(k) == s])
        line('all', both)
        # Not registered: the fall test lets a surfer who lies over on a board that has stopped ride on for up to a second.
        print('\nThe same with the ride ended where the surfer stops standing (under 4 m/s: 45 deg over, or under 0.3 of the weight on the feet, for 0.1 s)\n| | rides | 4 | 5 | 6 | 7 | 8 | mean, s, 8 at most | longer / shorter by 0.3 s |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        up = lambda w, k, t: F[w][k][-1]['tS'] > t - .009 and (gone(F[w][k]) or 99) > t
        end = lambda w, k: min(8, gone(F[w][k]) or F[w][k][-1]['tS'])
        for z in SIZE:
            line(SIZE[z], [k for k in both if size(k) == z])
            for s in (*STANCES, 'straight'): line(f'- {NAME[s]}', [k for k in both if size(k) == z and stance(k) == s])
        line('all', both)
    steers = [k for k in both if side(k)]
    if 'turn' in PARTS:
        print(f'\nM5 the turn since the stick, {B} less {A}, deg: today, then the median change (pairs; further round, less far)\n| | way 1.0 s | 1.5 s | 2.0 s | nose 1.0 s | 1.5 s | 2.0 s | the nose runs on, 2.0 to 3.5 s |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
        def line(n, K):
            out = []
            for q, a0, t in [(q, 1, t) for q in ('crs', 'hd') for t in (2, 2.5, 3)] + [('hd', 2, 3.5)]:
                D = []; O = []
                for k in K:
                    a, b = ((at(F[w][k], a0), at(F[w][k], t)) for w in (A, B))
                    if None in a or None in b: continue
                    x, y = (side(k) * wrap(e[q] - s[q]) for s, e in (a, b)); D.append(y - x); O.append(x)
                out.append(f'{med(O)} {med(D)} ({len(D)}; {sum(d > .5 for d in D)}, {sum(d < -.5 for d in D)})')
            print(f'| {n} | ' + ' | '.join(out) + ' |')
        for s in STANCES:
            for w in (0, 1, -1): line(NAME[s] + {0: '', 1: ', left', -1: ', right'}[w], [k for k in steers if stance(k) == s and w in (0, side(k))])
        line('all', steers)
    if 'runon' in PARTS:
        print(f'\nM5 later: the nose since the stick (tS 1), {B} less {A}, deg: today, then the median change, the worst tenth, and how many lose more than 10 deg (of the pairs that both still stand)\n| | tS 2 | 2.5 | 3 | 3.5 | 4 | 5 |\n| --- | --- | --- | --- | --- | --- | --- |')
        def line(n, K):
            out = []
            for t in (2, 2.5, 3, 3.5, 4, 5):
                D = []; O = []
                for k in K:
                    a, b = ((at(F[w][k], 1), at(F[w][k], t)) for w in (A, B))
                    if None in a or None in b: continue
                    x, y = (side(k) * wrap(e['hd'] - s['hd']) for s, e in (a, b)); D.append(wrap(y - x)); O.append(x)
                D.sort(); out.append(f'{med(O, 0)} {med(D)}, {D[len(D) // 10]:+.0f}, {sum(d < -10 for d in D)} of {len(D)}' if D else '-')
            print(f'| {n} | ' + ' | '.join(out) + ' |')
        for z in SIZE:
            line(SIZE[z], [k for k in steers if size(k) == z])
            for s in STANCES: line(f'- {NAME[s]}', [k for k in steers if size(k) == z and stance(k) == s])
        line('all', steers)
        print(f'\nM5 the run-on, judged: the same on the rides that still stand at 6 s in {A} (the line: no stance and size with 8 or more loses more than 3 deg in the middle at tS 4)\n| | tS 2 | 2.5 | 3 | 3.5 | 4 | 5 |\n| --- | --- | --- | --- | --- | --- | --- |')
        stay = [k for k in steers if at(F[A][k], 6)]
        for z in SIZE:
            line(SIZE[z], [k for k in stay if size(k) == z])
            for s in STANCES: line(f'- {NAME[s]}', [k for k in stay if size(k) == z and stance(k) == s])
        line('all', stay)
    if 'rock' in PARTS:
        print(f'\nM5 how often the lean turns back by 8 deg or more, a second, on a board under {SLOW} m/s with the stick centred, from tS 2.0 (times, seconds); the last second before a fall left out\n| | {A} | {B} | {A}, without the last second | {B}, without |\n| --- | --- | --- | --- | --- |')
        def line(n, K):
            c = []
            for end in (0, 1):
                for w in (A, B): x = [turns_back(F[w][k], 8, end) for k in K]; a, b = sum(p for p, _ in x), sum(p for _, p in x); c.append(f'{a / b:.2f} ({a}, {b:.0f})' if b else '-')
            print(f'| {n} | ' + ' | '.join(c) + ' |')
        for z in SIZE: line(SIZE[z], [k for k in both if size(k) == z])
        for s in (*STANCES, 'straight'): line(NAME[s], [k for k in both if stance(k) == s])
        line('all', both)
    if 'late' in PARTS:
        print(f'\nM7 falls after tS 2.5 on a board under {SLOW} m/s, the stick centred: the speed through the water as the lean passes 12 deg for the last time, m/s\n| | {A} | {B} |\n| --- | --- | --- |')
        def one(w, k):
            S = [r for r in F[w][k] if 'b' in r and r['at']]; t = fell(F[w][k])
            if t is None or t <= 2.5 or not S: return None
            i = len(S) - 1
            if abs(S[i]['b']) < 12: return None
            while i > 0 and abs(S[i - 1]['b']) >= 12: i -= 1
            r = S[i]; return (r['vW'], t - r['tS'], r['vG']) if r['tS'] > 2 and r['st'] == 0 and r['vW'] < SLOW else None
        def line(n, K):
            c = []
            for w in (A, B): L = [x for x in (one(w, k) for k in K) if x]; c.append(f'{median(x[0] for x in L):.1f} ({len(L)}; {sum(x[0] >= 4 for x in L)} at 4 or more); over the ground {median(x[2] for x in L):.1f}; {median(x[1] for x in L):.2f} s before the fall' if L else '-')
            print(f'| {n} | ' + ' | '.join(c) + ' |')
        for z in SIZE: line(SIZE[z], [k for k in both if size(k) == z])
        line('all', both)
    if 'sink' in PARTS:
        # Not registered. The board gives way under an upright surfer: the push under the feet falls below half the weight while the lean is still 5 deg or less, on a board under 4 m/s. The report calls these falls of the balance too.
        def sinks(w, k):
            S = [r for r in F[w][k] if 'b' in r and r['at']]; t = fell(F[w][k])
            if t is None or t <= 2.5 or not S or S[-1]['vW'] >= SLOW: return None
            r = next((r for r in S if r['tS'] > t - 1 and r['ld'] < .5), None)
            return r is not None and abs(r['b']) <= 5 and r['vW'] < 4
        print(f'\nNot registered: the falls after tS 2.5 on a board under {SLOW} m/s, and those of them where the board gives way under a surfer who still stands within 5 deg of upright\n| | {A} to 5 s | {B} to 5 s | {A} to 8 s | {B} to 8 s |\n| --- | --- | --- | --- | --- |')
        def line(n, K):
            c = []
            for t in (5, 8):
                for w in (A, B): L = [sinks(w, k) for k in K if fell(F[w][k]) and fell(F[w][k]) <= t]; L = [x for x in L if x is not None]; c.append(f'{len(L)}, {sum(L)} of them the board')
            print(f'| {n} | ' + ' | '.join(c) + ' |')
        for z in SIZE: line(SIZE[z], [k for k in both if size(k) == z])
        line('all', both)
    if 'hisway' in PARTS:
        # Not registered: December's 3.8f held the owner's own way (Compress a moment after the stand, straight) to 8 s on Medium, and every ride rolled over at 1 to 3 m/s through the water.
        K = [k for k in both if k.endswith('hisway') and size(k) == 'med']; print("\nNot registered: the owner's own way on Medium, to 8 s\n| ride | " + ' | '.join(f'{w}: ends, s | speed as the lean last passes 12 deg | lean at the end' for w in (A, B)) + ' |\n|' + ' --- |' * 7)
        for k in K:
            c = []
            for w in (A, B):
                S = [r for r in F[w][k] if 'b' in r and r['at']]; i = len(S) - 1
                while i > 0 and abs(S[i - 1]['b']) >= 12: i -= 1
                t = fell(F[w][k]); c += [f'{t:.2f}' if t else f"up at {S[-1]['tS']:.1f}", f"{S[i]['vW']:.1f}" if t and abs(S[-1]['b']) >= 12 else '-', f"{S[-1]['b']:.0f}"]
            print(f'| {k} | ' + ' | '.join(c) + ' |')
        for w in (A, B): L = [fell(F[w][k]) for k in K]; print(f'{w}: {sum(t is None for t in L)} of {len(L)} up at the end; the falls at {median([t for t in L if t]) if any(L) else float("nan"):.2f} s in the middle')
