"""How long each water of the sea takes on the card, by what lies beside it: python3 waters.py <from> <to> <ride.json ...> [--spans=229-234,242-247]
Reads the worker's diary (`water goes to the card`, `water is back`) and the page's pictures (big pass sent, finished on the card) of long.mjs' rides. A water counts as `beside a picture` when a
picture that was sent before it has not been finished when it goes to the card, else as `free`. For the pair's two waters: their time from the card's queue to the worker, and the picture's width then.
With --seconds: a line a ride, for each sea second the quickest tenth and the middle of its waters, ms. A second in which even the quickest takes about 3 ms more has its water worked out twice
(`cflSubsteps`: Big waves while they break)."""
import json, os, sys
args = [a for a in sys.argv[1:] if not a.startswith('--')]
spans = next((a.split('=')[1] for a in sys.argv[1:] if a.startswith('--spans=')), None)
begin, end, *files = args; begin, end = float(begin), float(end)
spans = [tuple(map(float, s.split('-'))) for s in spans.split(',')] if spans else [(begin, end)]
seconds = '--seconds' in sys.argv
middle = lambda v: sorted(v)[len(v) // 2] if v else float('nan')
mean = lambda v: sum(v) / len(v) if v else float('nan')
if not seconds: print(f'{"ride":28s} {"width":>5s} | the pair\'s 2nd water: beside a picture, ms (n) / free, ms (n) | the next pair\'s 1st water: beside / free | the picture: from its big pass to its end, ms')
for file in files:
    d = json.load(open(file)); rows = d['rows']; diary = [d['diary'][i:i + 3] for i in range(0, len(d['diary']), 3)]
    pictures = sorted((p[11], p[13]) for p in rows if len(p) > 13 and p[11] and p[13])
    sea = [(p[10], p[5], p[8]) for p in rows if p[10]]
    def when(t):
        lo, hi = 0, len(sea) - 1
        while lo < hi:
            m = (lo + hi + 1) // 2
            if sea[m][0] <= t: lo = m
            else: hi = m - 1
        return sea[lo][1], sea[lo][2]
    # The waters in their order: sent, then back, first in first out; `order` counts them since the hand-over.
    sent, waters, order = [], [], 0
    for what, t, _ in diary:
        if what == 0: order = 0
        elif what == 1: order += 1; sent.append((t, order))
        elif what == 2 and sent: at, k = sent.pop(0); waters.append((at, t - at, k))
    if seconds:
        of = {}
        for at, took, k in waters: of.setdefault(int(when(at)[0]), []).append(took)
        print(os.path.basename(file)[:-5]); print('  ' + '  '.join(f'{s}: {sorted(v)[len(v) // 10]:.1f}/{middle(v):.1f}' for s, v in sorted(of.items()) if begin <= s <= end))
        continue
    by = {}
    for at, took, k in waters:
        s, width = when(at)
        if not any(a <= s < b + 1 for a, b in spans): continue
        beside = any(a <= at < b for a, b in pictures if a > at - 200)
        by.setdefault(round(width), {}).setdefault((k, beside), []).append(took)
    shown = {}
    for a, b in pictures:
        s, width = when(a)
        if any(x <= s < y + 1 for x, y in spans): shown.setdefault(round(width), []).append(b - a)
    for width in sorted(by, reverse=True):
        w = by[width]; n = sum(map(len, w.values()))
        if n < 40: continue
        cell = lambda k, b: f'{mean(w.get((k, b), [])):5.1f} ({len(w.get((k, b), [])):3d})'
        print(f'{os.path.basename(file)[:-5]:28s} {width:4d}% | {cell(1, True)} / {cell(1, False)}  | {cell(2, True)} / {cell(2, False)} | {mean(shown.get(width, [])):5.1f}')
