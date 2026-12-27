# Rows for a report from whole rides, the real FPS first: python3 table.py <list.json>
# The list: [["what it is", "<ride.json>", from sea second, to sea second], …]. More than one ride in one line: a list of files; the numbers stand beside each other.
import json, sys, gzip
kept = lambda f: gzip.open(f, 'rt') if f.endswith('.gz') else open(f)  # results/rides has them packed
def mid(v, f=.5):
    v = sorted(v); return v[min(len(v) - 1, int(f * len(v)))] if v else float('nan')
def real(rows):
    out, a = [], 0
    for b in range(1, len(rows)):
        t = (rows[b][0] - rows[a][0]) / 1000
        if t >= 1: out.append((b - a) / t * min(1, (rows[b][5] - rows[a][5]) / t)); a = b
    return sum(out) / len(out), mid(out, .1)
def one(file, lo, hi):
    d = json.load(kept(file)); rows = [p for p in d['rows'] if lo <= p[5] <= hi]; wall = (rows[-1][0] - rows[0][0]) / 1000; r = real(rows)
    small = 100 * sum((p[8] if len(p) > 8 else 100) <= 61 for p in rows) / len(rows); sums = [s[2] for s in d.get('speed') or []] or [float('nan')]
    return f'{r[0]:.1f}', f'{r[1]:.1f}', f'{(len(rows) - 1) / wall:.1f}', f'{(rows[-1][5] - rows[0][5]) / wall:.2f}', f'{small:.0f} %', f'{min(sums):g} to {max(sums):g}'
if __name__ == '__main__':
    print('| | **real FPS** | nine seconds in ten reach | pictures a second | sea | of the time at 61 % of the width or less | control sum, ms |\n|---|---:|---:|---:|---:|---:|---:|')
    for label, files, lo, hi in json.load(open(sys.argv[1])):
        got = [one(f, lo, hi) for f in ([files] if isinstance(files, str) else files)]
        print(f'| {label} | ' + ' | '.join((f'**{x[0]}**' if i == 0 and len(got) == 1 else ', '.join(x)) for i, x in enumerate(zip(*got))) + ' |')
