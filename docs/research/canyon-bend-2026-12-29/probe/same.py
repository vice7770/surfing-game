"""same.py <look...> : which caught "waves" of a recording are one and the same wave (two surfers put down after each other can stand up on one wave): the crest at x 20 at the same second of the sea within 3 m."""
import json, sys
import numpy as np
from bends import series
def groups(path):
    look = json.load(open(path + '.json')); rec = json.load(open(path.replace('look/', 'rec/') + '.json')); pop = {q['wave']: q['pop'] for q in rec['surfers'] if q['hand'] == 'swim'}; way = {}
    for w in look['waves']: way[w['wave']] = {round(pop[w['wave']] + f['t'], 1): float(series(f, 'z')[20 - look['x0']]) for f in w['frames']}
    out = []
    for a in way:
        for g in out:
            both = sorted(set(way[a]) & set(way[g[0]]))
            if len(both) > 5 and np.nanmedian([abs(way[a][t] - way[g[0]][t]) for t in both]) < 3: g.append(a); break
        else: out.append([a])
    return out
if __name__ == '__main__':
    for path in sys.argv[1:]: g = groups(path); print(f"{path.split('/')[-1]}: {len(g)} waves, {g}")
    # one/<sea>.json: the same look with each wave once (its first surfer), for everything that is about the wave and not about the rider.
    import os
    for path in sys.argv[1:]:
        look = json.load(open(path + '.json')); keep = {min(g) for g in groups(path)}; look['waves'] = [w for w in look['waves'] if w['wave'] in keep]; to = path.replace('look/', 'one/'); os.makedirs(os.path.dirname(to), exist_ok=True); json.dump(look, open(to + '.json', 'w'))
