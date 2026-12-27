"""What page, worker and card do one after the other in a ride: python3 story.py <ride.json> <sea second> [pictures, 8 by default]
Two columns, ms from the first picture's begin: the sea's worker (hand-over in, water with the card, water back, answer out) and the page (its frame, its big pass, when the card has finished it)."""
import json, sys
file, second, many = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 8
d = json.load(open(file)); rows = [p for p in d['rows'] if p[5] >= second][:many + 1]
t0, t1 = rows[0][10], rows[-1][10]
events = [(t, 0, ('hand-over in', 'water goes to the card', 'water is back', 'answer out')[what] + (f' ({steps} steps)' if what == 0 else ''))
          for what, t, steps in (d['diary'][i:i + 3] for i in range(0, len(d['diary']), 3)) if t0 - 1 <= t <= t1]
for p in rows[:-1]:
    events.append((p[10], 1, f'picture begins, sea {p[5]:.3f}, width {p[8]} %'))
    if p[11] == p[11] and p[11] is not None: events.append((p[11], 1, f'big pass sent, {p[12] - p[11]:.1f} ms of work' + (f' [{p[14]}]' if len(p) > 14 and p[14] else '')))
    if len(p) > 13 and p[13]: events.append((p[13], 1, f'the card has finished it ({p[13] - p[11]:.1f} ms after)' if p[11] == p[11] else 'the card has finished it'))
last = {}
for t, who, text in sorted(events):
    print(f'{t - t0:7.1f}  ' + (f'{text:38s}' if who == 0 else ' ' * 38 + text))
