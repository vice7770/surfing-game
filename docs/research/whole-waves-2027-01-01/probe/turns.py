# turns.py <folder>: how far the surfers turned, counted by WAVE, in the rides <size>-<seed>-<today|whole>.jsonl of one folder (made by scripts/stability-ride.ts, MODE=organic).
# A turn is the largest change of the course within 5 s of standing, of the tries that lasted 5 s. Prints the waves of both seas, the turn against the speed, and what the new sea adds at the same speed.
import collections, glob, json, re, sys
import numpy as np

def waves(path):
    rows, out = collections.defaultdict(list), {}
    for line in open(path):
        d = json.loads(line)
        if d['kind'] == 'f' and d['tS'] <= 5 and d['script'] != 'hisway': rows[d['wave'], d['script']].append((d['tS'], d['crs'], d['vG']))
    for (wave, _), f in rows.items():
        t, course, speed = np.array(f).T
        if t[-1] < 4.9: continue
        course = np.unwrap(np.radians(course))
        out.setdefault(wave, []).append((np.degrees(np.max(np.abs(course - course[0]))), speed.mean()))
    return [(np.median([a for a, _ in w]), np.mean([v for _, v in w])) for w in out.values()]

rng = np.random.default_rng(1)
Q = collections.defaultdict(list)
for path in sorted(glob.glob(sys.argv[1] + '/*.jsonl')):
    size, seed, kind = re.match(r'.*/(\w+)-(\d+)-(today|whole)\.jsonl', path).groups()
    Q[size] += [(turn, speed, kind == 'whole') for turn, speed in waves(path)]
for size, rows in Q.items():
    q = np.array(rows, float)
    if len(set(q[:, 2])) < 2: continue
    fit = lambda a: np.linalg.lstsq(np.c_[np.ones(len(a)), a[:, 1] - q[:, 1].mean(), a[:, 2]], a[:, 0], rcond=None)[0]
    again = np.array([fit(q[rng.integers(0, len(q), len(q))]) for _ in range(4000)])
    for new, name in ((0, 'today'), (1, 'new')):
        a = q[q[:, 2] == new]
        print(f'{size} {name}: {len(a)} waves, turned {np.median(a[:, 0]):.0f} degrees (the middle wave), {a[:, 1].mean():.1f} m/s over the ground')
    low, high = np.percentile(again[:, 2], [5, 95])
    print(f'{size}: {fit(q)[1]:+.1f} degrees for each m/s more; at the same speed the new sea adds {fit(q)[2]:+.1f} (90 % between {low:+.1f} and {high:+.1f})')
