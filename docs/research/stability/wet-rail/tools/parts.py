"""parts.py <runs>: the rides of parts.ts (`<runs>/parts/*.jsonl`), when each surfer falls by arm, and whether `off` and `on` are the report's own rides (`<runs>/off`, `<runs>/on`)."""
import glob, json, os, sys
from collections import defaultdict
R = sys.argv[1]; ARMS = ('off', 'late', 'on', 'in', 'after')
def read(f):
    out = defaultdict(list)
    for l in open(f):
        if l.startswith('{"kind":"f"'): d = json.loads(l); out[d.get('wave'), d.get('script')].append(d)
    return out
print('| ride | ' + ' | '.join(ARMS) + ' | off and on are the report\'s own |\n|' + ' --- |' * (len(ARMS) + 2))
sums = defaultdict(lambda: [0, 0, 0])
for f in sorted(glob.glob(f'{R}/parts/*.jsonl')):
    n = os.path.basename(f)[:-6]
    if n.startswith('tw'):
        print(n, read(f).get((None, None), [{}])[-1].get('tS'), 'attached' if read(f)[None, None][-1]['at'] else 'fell'); continue
    X = read(f); HOLD = json.loads(open(f).readline())['hold']; main = {w: read(f'{R}/{w}/{n}.jsonl') for w in ('off', 'on')}
    for wave, ride in sorted({(w, s.rsplit(':', 1)[0]) for w, s in X}):
        c = []; same = []
        for a in ARMS:
            F = X.get((wave, f'{ride}:{a}'))
            if not F or (F[-1]['at'] and F[-1]['tS'] < HOLD - .05): c.append('-'); continue
            fell = F[-1]['tS'] if F[-1]['at'] == 0 else None; c.append(f'{fell:.2f}' if fell else 'up'); sums[a][0] += 1; sums[a][1] += bool(fell and fell <= 5); sums[a][2] += bool(fell)
            if a in main:
                M = main[a].get((wave, ride), []); G = [{k: v for k, v in r.items() if k != 'script'} for r in F[:len(M)]]
                same.append('yes' if M and G == [{k: v for k, v in r.items() if k != 'script'} for r in M] else 'NO')
        print(f"| {n.replace('_', ':')}:w{wave}:{ride} | " + ' | '.join(c) + f" | {', '.join(same)} |")
for a in ARMS: print(a, 'rides', sums[a][0], 'down within 5 s', sums[a][1], 'down within 8 s', sums[a][2])
