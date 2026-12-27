# Long measurements beside each other, over the same sea seconds: python3 rides.py <from> <to> <file.json …>
import json, sys, gzip
kept = lambda f: gzip.open(f, 'rt') if f.endswith('.gz') else open(f)  # results/rides has them packed
lo, hi = float(sys.argv[1]), float(sys.argv[2])
def mid(v, f=.5):
    v = sorted(v); return v[min(len(v) - 1, int(f * len(v)))] if v else float('nan')
# The owner, 26 December 2026: "when i mean fps I mean everything." So first the real FPS: in each second the pictures times the game's speed (at most 1); its mean, and what nine seconds in ten reach.
def real(rows):
    out, a = [], 0
    for b in range(1, len(rows)):
        t = (rows[b][0] - rows[a][0]) / 1000
        if t >= 1: out.append((b - a) / t * min(1, (rows[b][5] - rows[a][5]) / t)); a = b
    return (sum(out) / len(out), mid(out, .1)) if out else (float('nan'),) * 2
print(f'{"ride":<26}{"as":<9}{"sea s":<12}{"REAL FPS":>9}{"9 in 10":>8}{"sea":>7}{"pict/s":>8}{"late %":>8}{"worst1%":>9}{"step ms":>9}{"wait":>6}{"page ms":>9}  sizes, fixed sum (processor)')
for f in sys.argv[3:]:
    d = json.load(kept(f)); rows = [p for p in d['rows'] if lo <= p[5] <= hi]
    if len(rows) < 30: print(f, 'too short', len(rows)); continue
    wall = (rows[-1][0] - rows[0][0]) / 1000; gaps = [b[0] - a[0] for a, b in zip(rows, rows[1:])]
    due = 1000 / 30 if (d.get('graphics') or {}).get('frameLimit') == 30 else 1000 / 60
    late = 100 * sum(g > due * 1.2 for g in gaps) / len(gaps); worst = sorted(gaps, reverse=True)[:max(1, len(gaps) // 100)]
    sizes = {}
    for p in rows: k = p[8] if len(p) > 8 else 100; sizes[k] = sizes.get(k, 0) + 1
    size = ' '.join(f'{k}%:{100 * n / len(rows):.0f}' for k, n in sorted(sizes.items(), reverse=True))
    sums = [s[2] for s in d.get('speed') or []] or [float('nan')]; bad = '  DISTURBED' if max(sums) > 15.9 * float(d.get('as', '1x1').split('x')[0]) else ('  no control sum' if sums[0] != sums[0] else '')
    name = f"{d['arm']} {d['place']}{' stand' if d.get('stand') else ''}"
    print(f"{name:<26}{d.get('as', '1x1'):<9}{rows[0][5]:.0f}-{rows[-1][5]:<8.0f}{real(rows)[0]:9.1f}{real(rows)[1]:8.1f}{(rows[-1][5] - rows[0][5]) / wall:7.3f}{(len(rows) - 1) / wall:8.1f}{late:8.1f}{1000 * len(worst) / sum(worst):9.1f}{mid([p[6] for p in rows]):9.1f}{mid([p[7] for p in rows]):6.1f}{mid([p[2] for p in rows]):9.1f}  {size}; {min(sums)}-{max(sums)}{bad}")
    if not d.get('stand'): continue
    # The same ride in two parts: pictures while somebody stands, and the others. A stretch counts from its second picture on.
    for want, words in ((1, 'standing'), (0, 'not standing')):
        t = sea = n = lates = 0; step = []; page = []
        for a, b in zip(rows, rows[1:]):
            if a[9] != want or b[9] != want: continue
            t += (b[0] - a[0]) / 1000; sea += b[5] - a[5]; n += 1; lates += (b[0] - a[0]) > due * 1.2; step.append(b[6]); page.append(b[2])
        if n: print(f"{'   ' + words:<47}{n / t * min(1, sea / t):9.1f}{'':8}{sea / t:7.3f}{n / t:8.1f}{100 * lates / n:8.1f}{'':9}{mid(step):9.1f}{'':6}{mid(page):9.1f}  {t:.0f} s of it")
