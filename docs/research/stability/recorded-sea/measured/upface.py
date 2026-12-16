"""upface.py <root> <arm>...: rides steered further up the face (surf0.6-100, surf1-110): how many pass 100, 120, 140 degrees (180 = straight up the face), how many are still up 0.5, 1, 2 s after that, and lean, rail, speed, stick and slope as they pass 100 and 120."""
import json, glob, re, statistics as st, sys
root = sys.argv[1]
for arm in sys.argv[2:]:
    R = []
    for f in sorted(glob.glob(f'{root}/{arm}/V/*.jsonl')):
        for l in open(f):
            d = json.loads(l)
            if d.get('kind') == 'ride' and 'cm' in d: R.append((1 if re.search(r'\dL', d['script']) else -1, d))
    print(arm, len(R), 'rides')
    for a in (90, 100, 120, 140):
        E = []
        for o, d in R:
            h = [o * x for x in d['h']]; i = next((j for j in range(len(h)) if h[j] >= a), None)
            if i is None: continue
            k = min(len(h) - 1, i + 12); E.append(((len(h) - i) / 60, o * d['b'][i], o * d['r'][i], d['v'][i], o * (d['st'][i] or 0), d['sl'][i], d['ah'][i], d['q'][i], (h[k] - h[i]) / ((k - i) / 60) if k > i else 0))
        m = lambda k, n=0: round(st.median([e[k] for e in E]), n)
        print(f"  pass {a}: {len(E)}; still up 0.5, 1, 2 s later {[sum(e[0] >= t for e in E) for t in (.5, 1, 2)]}; lean {m(1)} rail {m(2)} speed {m(3,1)} stick {m(4,1)} slope {m(5)} ahead {m(6,1)} bar {m(7,2)}; turning {m(8)} deg/s in the next 0.2 s")
