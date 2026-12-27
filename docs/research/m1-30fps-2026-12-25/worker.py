# What the sea's worker does, function by function (long.mjs --worker=<sea second>x<seconds>:<file>, a build made with `--minify false`):
#   python3 worker.py <file> seconds [name,name,…]        ms of each function with its calls, per step of the sea, one line a sea second
#   python3 worker.py <file> compare <from-to[,from-to]> <from-to>   what the second stretch costs more a step than the first: own time, and with calls
#   python3 worker.py <file> top <from-to> [rows]         the dearest functions of a stretch, a step
#   python3 worker.py <file> under <name> <from-to> [rows]   what is called inside one function, own time a step
#   python3 worker.py <file> callers <name> <from-to> [rows]   by which way it is called: its six callers, ms a step
# A step is 1/60 s of the sea. A function's own time holds what the compiler has put into it.
import bisect, collections, json, sys

raw = json.load(open(sys.argv[1])); what = sys.argv[2]
sea_t, sea_s = [p[0] for p in raw['sea']], [p[1] for p in raw['sea']]


def second(t):
    i = min(max(bisect.bisect_left(sea_t, t), 1), len(sea_t) - 1)
    a, b, x, y = sea_t[i - 1], sea_t[i], sea_s[i - 1], sea_s[i]
    return x + (y - x) * (t - a) / (b - a) if b > a else y


# The worker with the most work is the sea's.
def busy(w):
    idle = {n['id'] for n in w['profile']['nodes'] if n['callFrame']['functionName'] in ('(idle)', '(program)', '(root)')}
    return sum(d for s, d in zip(w['profile']['samples'], w['profile']['timeDeltas'][1:]) if s not in idle)


w = max(raw['workers'], key=busy); p = w['profile']; nodes = {n['id']: n for n in p['nodes']}; parent = {}
for n in p['nodes']:
    for c in n.get('children', []): parent[c] = n['id']


def name(n):
    f = n['callFrame']; own = f['functionName'] or '(anonymous)'
    return own if own.startswith('(') and own.endswith(')') and own != '(anonymous)' else f"{own}@{f['lineNumber'] + 1}"


names = {i: name(n) for i, n in nodes.items()}; chain = {}


def up(i):
    if i not in chain:
        out, k = [], i
        while k is not None: out.append(names[k]); k = parent.get(k)
        chain[i] = tuple(out)
    return chain[i]


# Each sample's time, on the page's clock: the profile was stopped at `stopped`.
offset = w['stopped'] - p['endTime'] / 1000; t = p['startTime']; samples = []
for i, d in zip(p['samples'], p['timeDeltas']): t += d; samples.append((second(t / 1000 + offset), i, d / 1000))
low, high = min(s[0] for s in samples), max(s[0] for s in samples)


def between(text):
    return [tuple(float(x) for x in part.split('-')) for part in text.split(',')]


def sums(ranges, inside=None):
    own, whole, steps = collections.Counter(), collections.Counter(), 60 * sum(min(b, high) - max(a, low) for a, b in ranges)
    for s, i, d in samples:
        if not any(a <= s < b for a, b in ranges): continue
        c = up(i)
        if inside and not any(x.split('@')[0] == inside or x == inside for x in c): continue
        own[c[0]] += d
        for x in set(c): whole[x] += d
    return {k: v / steps for k, v in own.items()}, {k: v / steps for k, v in whole.items()}


if what == 'seconds':
    wanted = sys.argv[3].split(',') if len(sys.argv) > 3 else []
    by = {}
    for s, i, d in samples:
        row = by.setdefault(int(s), collections.Counter()); c = up(i)
        if c[0] not in ('(idle)', '(program)', '(root)'): row['work'] += d
        for x in {x.split('@')[0] for x in c} | set(c): row[x] += d
    print('sea s   work  ' + ' '.join(f'{x[:13]:>13}' for x in wanted))
    for s in sorted(by): print(f"{s:5d} {by[s]['work'] / 60:6.2f}  " + ' '.join(f'{by[s][x] / 60:13.2f}' for x in wanted))
elif what == 'compare':
    a, b = sums(between(sys.argv[3])), sums(between(sys.argv[4])); rows = int(sys.argv[5]) if len(sys.argv) > 5 else 25
    for k, title in ((0, 'own time'), (1, 'with calls')):
        print(f'-- {title}, ms a step: {sys.argv[3]}, {sys.argv[4]}, more')
        for x in sorted(set(a[k]) | set(b[k]), key=lambda x: a[k].get(x, 0) - b[k].get(x, 0))[:rows]: print(f'{a[k].get(x, 0):7.2f} {b[k].get(x, 0):7.2f} {b[k].get(x, 0) - a[k].get(x, 0):+7.2f}  {x}')
elif what == 'top':
    own, whole = sums(between(sys.argv[3])); rows = int(sys.argv[4]) if len(sys.argv) > 4 else 30
    print('ms a step: own, with calls'); [print(f'{v:7.2f} {whole[x]:7.2f}  {x}') for x, v in sorted(own.items(), key=lambda q: -q[1])[:rows]]
elif what == 'under':
    own, whole = sums(between(sys.argv[4]), sys.argv[3]); rows = int(sys.argv[5]) if len(sys.argv) > 5 else 30
    print(f'inside {sys.argv[3]}, ms a step: own, with calls'); [print(f'{v:7.2f} {whole[x]:7.2f}  {x}') for x, v in sorted(own.items(), key=lambda q: -q[1])[:rows]]
elif what == 'callers':
    ranges = between(sys.argv[4]); rows = int(sys.argv[5]) if len(sys.argv) > 5 else 12; ways = collections.Counter(); steps = 60 * sum(min(b, high) - max(a, low) for a, b in ranges)
    for s, i, d in samples:
        if not any(a <= s < b for a, b in ranges): continue
        c = up(i); at = [k for k, x in enumerate(c) if x.split('@')[0] == sys.argv[3]]
        if at: ways[' < '.join(x.split('@')[0] for x in c[at[-1]:at[-1] + 7])] += d
    for x, v in ways.most_common(rows): print(f'{v / steps:7.2f}  {x}')
