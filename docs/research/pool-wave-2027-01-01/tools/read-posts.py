# Does each wave come alone? From the water's height at fixed places, ten times a second (`posts` of pool-wave.ts, MODE=face).
# usage: python3 read-posts.py <face.json>... [skip=<s>]   For each place: how many good waves, how many with a smaller crest before the next one, how high it is against the good one, when it comes.
import json, sys
skip = 0
files = []
for a in sys.argv[1:]:
    if a.startswith('skip='): skip = float(a[5:])
    else: files.append(a)
for f in files:
    d = json.load(open(f)); sea = d['sea']; T = sea['tp']
    if 'posts' not in d: print(f, 'has no posts'); continue
    at = d['posts']['at']; rows = [r for r in d['posts']['rows'] if r[0] - sea['first'] >= skip]
    print(f"{f.split('/')[-1]}: {sea['spot']} {sea['swell']} seed {sea['seed']}, {len(rows)/10:.0f} s")
    for k, p in enumerate(at):
        t = [r[0] for r in rows]; e = [r[k+1] for r in rows]
        # crests: higher than everything within 0.6 s; height over the lower of the two hollows beside them
        tops = [i for i in range(6, len(e)-6) if e[i] == max(e[i-6:i+7]) and e[i] > e[i-6] and e[i] > e[i+6]]
        waves = []
        for n, i in enumerate(tops):
            a = tops[n-1] if n else 0; b = tops[n+1] if n+1 < len(tops) else len(e)-1
            before, after = min(e[a:i+1]), min(e[i:b+1])
            waves.append((t[i], e[i]-before, e[i]-after))
        if not waves: print('  none'); continue
        big = sorted(w[1] for w in waves)[-max(1, len(waves)//4)]
        good = [w for w in waves if w[1] >= 0.6*big]
        small = [w for w in waves if w[1] < 0.6*big and min(w[1], w[2]) >= 0.05*big]
        near = []
        for g in good:
            s = [w for w in small if 0 < w[0]-g[0] < 0.9*T]
            if s: m = max(s, key=lambda w: w[1]); near.append((m[1]/g[1], m[0]-g[0]))
        line = f"  x {p['x']:6.1f} z {p['z']:7.1f}: {len(good)} good waves, {sum(g[1] for g in good)/len(good):.2f} m; with a smaller crest behind: {len(near)}"
        if near: line += f", {100*sum(n[0] for n in near)/len(near):.0f} % as high, {sum(n[1] for n in near)/len(near):.1f} s later"
        print(line)
