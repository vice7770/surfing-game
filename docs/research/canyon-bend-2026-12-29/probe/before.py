"""before.py <rec...> : the next crest in front of the surfer (toward the beach), every half second from 1 to 6 s after the pop-up.
A crest in front: the first highest place 5 to 30 m before the surfer in their column that stands at least 0.7 m over the lowest water on its sea side and on its beach side (15 m).
It is then followed column by column, 2 m at most from one metre to the next, from 40 m to the left (-x) to 40 m to the right of the surfer.
breaks: breaking strength over 0.15, the game's own measure of white (CANYON_HOLD.white), within 4 m of it in at least 5 of those columns. With 0.5 as the measure a crest that breaks weakly and is drawn white was missed.
bend: the most metres a place of it lies nearer the beach than the straight line between the places 15 m either side."""
import json, sys
import numpy as np
for path in sys.argv[1:]:
    rec = json.load(open(path + '.json')); w, d, x0, z0, size = rec['w'], rec['d'], rec['x0'], rec['z0'], rec['bytes']; T = np.array(rec['times']); raw = np.memmap(path + '.bin', np.uint8, 'r'); per = {}
    for q in rec['surfers']:
        if q['hand'] == 'swim' or q.get('from') or q['pop'] is None: continue
        for half in range(2, 13):
            t = q['pop'] + half / 2
            if t > (q['fell'] or q['rows'][-1][0]): break
            row = min(q['rows'], key=lambda r: abs(r[0] - t)); n = int(np.argmin(np.abs(T - t)))
            if abs(T[n] - t) > .06 or abs(row[0] - t) > .11: continue
            H = np.frombuffer(raw[n * size:n * size + 2 * w * d].tobytes(), np.int16).reshape(d, w) * 1e-4; B = np.frombuffer(raw[n * size + 2 * w * d:n * size + 3 * w * d].tobytes(), np.uint8).reshape(d, w) / 250
            i, k = int(round(row[2] - x0)), int(round(row[4] - z0)); found = None
            for j in range(k + 5, min(d - 16, k + 31)):
                c = H[j, i]
                if c == H[j - 3:j + 4, i].max() and c - H[max(0, j - 15):j, i].min() >= .7 and c - H[j:j + 16, i].min() >= .7: found = j; break
            if found is None: per.setdefault(q['wave'], []).append((half / 2, None, 0, False, 0.)); continue
            line = {i: found}
            for way in (-1, 1):
                j = found
                for c in range(i + way, i + way * 41, way):
                    if not 0 <= c < w: break
                    lo = max(0, j - 2); m = lo + int(np.argmax(H[lo:j + 3, c])); j = m; line[c] = j
            xs = np.array(sorted(line)); zs = np.array([line[c] for c in xs], float); zs = np.convolve(np.pad(zs, 1, 'edge'), np.ones(3) / 3, 'valid'); bend = max((zs[m] - (zs[m - 15] + zs[m + 15]) / 2 for m in range(15, len(zs) - 15)), default=0.)
            breaks = sum(B[max(0, line[c] - 4):line[c] + 5, c].max() > .15 for c in xs) >= 5
            per.setdefault(q['wave'], []).append((half / 2, found - k, float(H[found, i] - H[found:found + 16, i].min()), breaks, bend))
    some = [u for u in per.values() if any(r[1] is not None for r in u)]
    print(f"{path.split('/')[-1]}: {len(per)} waves; a crest close in front on {len(some)}; it breaks somewhere within 40 m on {sum(any(r[3] for r in u) for u in per.values())}; it bends by 2 m or more on {sum(any(r[4] >= 2 for r in u) for u in per.values())}")
    for wave in sorted(per):
        v = per[wave]; f = [r for r in v if r[1] is not None]
        if f: print(f"   wave {wave}: in {100 * len(f) / len(v):3.0f}% of the looks, {min(r[0] for r in f):.1f} to {max(r[0] for r in f):.1f} s; {np.median([r[1] for r in f]):.0f} m before the surfer (nearest {min(r[1] for r in f)}), {np.median([r[2] for r in f]):.1f} m high; breaks in {sum(r[3] for r in f)}, most bend {max(r[4] for r in f):.1f} m at {max(f, key=lambda r: r[4])[0]:.1f} s")
        else: print(f'   wave {wave}: none')
