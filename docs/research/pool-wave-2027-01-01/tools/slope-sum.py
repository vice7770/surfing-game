"""slope-sum.py <slope.json>…: one row a file (a height over a depth): the crest's speed; by slope the seconds of the surfer who only stands; how many of the other rides reach 5 and 10 s, and the longest"""
import json, sys
rows = []
for f in sys.argv[1:]:
    try: d = json.load(open(f))
    except FileNotFoundError: continue
    by = {}
    for r in d['rides']: by.setdefault(r['H'], []).append(r)
    for H, rs in by.items():
        ok = [r for r in rs if r['hand'] and r['stand'] is not None]; none = sorted({r['S'] for r in rs if not r['hand']})
        if not ok: rows.append((99, f"{H:5.2f} m over {d['ratio'] * H:4.2f} m: never lifted at any slope ({', '.join(str(int(s)) for s in none)}°)")); continue
        held = lambda r: (r['fell'] if r['fell'] is not None else r['rows'][-1][0]) - r['stand']
        rest = [held(r) for r in ok if r['hand'] != 'stand']; stand = ', '.join(f"{int(r['S'])}° {held(r):.1f}" for r in ok if r['hand'] == 'stand')
        rows.append((ok[0]['speed'], f"{H:5.2f} m over {d['ratio'] * H:4.2f} m: crest {ok[0]['speed']:.2f} m/s | stands only: {stand} | the other {len(rest)} rides: {sum(v >= 5 for v in rest)} reach 5 s, {sum(v >= 10 for v in rest)} reach 10 s, longest {max(rest):.1f}" + (f" | never lifted at {', '.join(str(int(s)) for s in none)}°" if none else '')))
for _, line in sorted(rows, key=lambda r: r[0]): print(line)
