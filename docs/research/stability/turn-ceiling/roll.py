"""Pull beside roll, read as sensors in a board read them, from stored rides: python3 roll.py <regular expression on the ride's name> <rides.jsonl> …
For each ride that stands, the best 0.96 s of the nose's way round in the low turn: mean pull (nose's turning rate x speed over the ground), mean and most roll of
the board from the horizon, speed over ground and through the water. Middle over a wave's rides, then over waves."""
import gzip, json, math, re, sys
import numpy as np
pat = re.compile(sys.argv[1]); G = 9.81; W = 58
out = {}
for name in sys.argv[2:]:
    op = gzip.open if name.endswith('.gz') else open
    for line in op(name, 'rt'):
        r = json.loads(line)
        if r.get('kind') != 'ride' or not r.get('rows') or not pat.search(r['name']): continue
        a = np.array([[np.nan if x is None else x for x in row[:27]] for row in r['rows']], float)
        a = a[a[:, 1] == 3]
        if len(a) < W + 12: continue
        qx, qy, qz, qw = a[:, 5], a[:, 6], a[:, 7], a[:, 8]
        nose = np.stack([2 * (qx * qz + qw * qy), 2 * (qy * qz - qw * qx), 1 - 2 * (qx**2 + qy**2)], 1)
        up = np.stack([2 * (qx * qy - qw * qz), 1 - 2 * (qx**2 + qz**2), 2 * (qy * qz + qw * qx)], 1)
        left = np.stack([1 - 2 * (qy**2 + qz**2), 2 * (qx * qy + qw * qz), 2 * (qx * qz - qw * qy)], 1)
        # Roll of the deck about the nose, from the horizon (as an IMU gives it): the left edge's drop.
        roll = np.degrees(np.arcsin(np.clip(-left[:, 1], -1, 1)))
        head = np.unwrap(np.arctan2(nose[:, 0], nose[:, 2]))
        t = a[:, 0]; v = np.hypot(a[:, 9], a[:, 11]); v3 = np.sqrt((a[:, 9:12]**2).sum(1))
        way = np.degrees(head[W:] - head[:-W])
        for turn, sign in (('low', None), ('back', None)):
            pass
        # The first big swing is the low turn; its side is that of the largest way round in the first 3 s.
        n = min(len(way), 180)
        k = int(np.argmax(np.abs(way[:n]))); s = np.sign(way[k])
        back = -s * way
        j = k + int(np.argmax(back[k:])) if len(back) > k else k
        for word, i, sg in (('low', k, s), ('back', j, -s)):
            if sg * way[i] < 25: continue
            sl = slice(i, i + W)
            w = np.gradient(head[sl], t[sl]) * sg
            out.setdefault(word, {}).setdefault((name, r['wave']), []).append([sg * way[i], np.mean(w * v[sl]) / G, np.mean(sg * roll[sl]), np.max(sg * roll[sl]), np.mean(v[sl]), np.mean(a[sl, 26]), np.max(w * v[sl]) / G])
for word, waves in out.items():
    m = np.array([np.median(np.array(x), 0) for x in waves.values()]); q = np.median(m, 0); lo = np.percentile(m, 25, 0); hi = np.percentile(m, 75, 0)
    print(f"{word:4} {len(waves)} waves {sum(map(len, waves.values()))} rides | way round in 0.96 s {q[0]:.0f} deg ({lo[0]:.0f}-{hi[0]:.0f}) | pull {q[1]:.2f} g ({lo[1]:.2f}-{hi[1]:.2f}) | roll mean {q[2]:.0f} ({lo[2]:.0f}-{hi[2]:.0f}) most {q[3]:.0f} | speed ground {q[4]:.1f} water {q[5]:.1f} | pull/tan(mean roll) {np.median(m[:,1]/np.tan(np.radians(m[:,2]))):.2f}, /tan(most) {np.median(m[:,1]/np.tan(np.radians(m[:,3]))):.2f}")
