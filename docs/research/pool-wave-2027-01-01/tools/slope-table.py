"""slope-table.py <slope.json>…: one row a slope: seconds stood by a surfer who only stands; the best of the other hands, and how fast along the wave that one went in its second half"""
import json, sys
for f in sys.argv[1:]:
    try: d = json.load(open(f))
    except FileNotFoundError: continue
    C = {k: i for i, k in enumerate(d['columns'])}; by = {}
    for r in d['rides']: by.setdefault((r['H'], r['S']), []).append(r)
    for (H, S), rs in sorted(by.items()):
        ok = [r for r in rs if r['hand'] and r['stand'] is not None]
        if not ok: print(f'{H:5.2f} m  depth {d["ratio"]:.2f}  {S:4.0f}°  never lifted'); continue
        held = lambda r: (r['fell'] if r['fell'] is not None else r['rows'][-1][0]) - r['stand']
        stand = next((held(r) for r in ok if r['hand'] == 'stand'), float('nan')); rest = sorted((held(r), r['hand'], r) for r in ok if r['hand'] != 'stand'); rest.sort(key=lambda v: v[0]); best = rest[-1]
        half = [x for x in best[2]['rows'] if x[0] > best[2]['stand'] + best[0] / 2]; v = sorted(abs(x[C['vx']]) for x in half); mid = sorted(h[0] for h in rest)[len(rest) // 2]
        print(f"{H:5.2f} m  depth {d['ratio']:.2f}  {S:4.0f}°  crest {ok[0]['speed']:.1f} m/s | stands {stand:5.1f} s | other hands, middle {mid:5.1f} s, best {best[0]:5.1f} s ({best[1]}{'' if best[2]['fell'] is not None else ', still up'}), {v[len(v)//2] if v else 0:.1f} m/s along")
