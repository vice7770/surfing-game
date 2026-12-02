"""3.8m: the steered rides' time course by arm (medians over the rides still standing at each time; toward the steer):
the body's bank, the rail, the balance's reference bank (rBank) and roll (rRoll), the lean asked (ask), the schedule's
rail (sRail), and the share of rides still up. usage: python3 -I trace.py <bench dir> <stance> [arms]"""
import json, os, statistics as st, sys
bench, stance = sys.argv[1], sys.argv[2]
arms = (sys.argv[3] if len(sys.argv) > 3 else 'A0,A1,A2,A3').split(',')
T = [1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5]
for a in arms:
    folder = os.path.join(bench, a)
    rides = {}
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.jsonl') or '_s' not in name: continue
        for line in open(os.path.join(folder, name)):
            if not line.startswith('{"kind":"o"'): continue
            d = json.loads(line)
            s = d['script']
            if not s.startswith(stance + ':') or s.endswith('straight'): continue
            side = 1 if s.endswith('left') else -1
            rides.setdefault((name, s, d['wave']), {})[round(d['tS'], 2)] = (side, d)
    n = len(rides)
    print(f'{a} ({n} rides)  t: up | bank | rail | rBank | rRoll | ask | sRail')
    for t in T:
        rows = [r[t] for r in rides.values() if t in r]
        if not rows: continue
        m = lambda k: st.median([sd * (d.get(k) or 0) for sd, d in rows])
        print(f'   {t:4.2f}: {len(rows) / n:4.2f} | {m("bank"):5.1f} | {m("rail"):5.1f} | {m("rBank"):5.1f} | {m("rRoll"):5.1f} | {m("ask"):5.1f} | {m("sRail"):5.1f}')
