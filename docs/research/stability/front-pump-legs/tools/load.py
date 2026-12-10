"""3.9p Part 1: load rides from the 3.9o rows, keeping the fields the anatomy needs. Read only."""
import json, math, os, pickle, sys
FK = ('tS', 'at', 'ph', 'vW', 'res', 'mg', 'gr', 'kn', 'lim', 'ps', 'fl', 'fp', 'sc')
WK = ('tS', 'lr', 'le', 'lv', 'lf', 'lL', 'lk', 'lrr', 'lh', 'cM', 'cA', 'cAl', 'cH', 'kn', 'hd', 'bey', 'aT', 'ank')
BK = ('tS', 'bf', 'bu', 'sy', 'wet', 'dA', 'tD', 'vb', 'vr')
OK = ('tS', 'roll', 'bank', 'rail', 'hdg')
def load(path, want=None):
    rides = {}
    for line in open(path):
        r = json.loads(line); k = r.get('kind')
        if k not in ('f', 'w', 'b', 'o', 'summary'): continue
        key = (r['script'], r['wave'])
        if want and r['script'] not in want: continue
        d = rides.setdefault(key, {'f': [], 'w': [], 'b': [], 'o': [], 'summary': None})
        if k == 'summary': d['summary'] = r; continue
        keys = {'f': FK, 'w': WK, 'b': BK, 'o': OK}[k]
        d[k].append({x: r.get(x) for x in keys})
    return rides
if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    want = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
    pickle.dump(load(src, want), open(dst, 'wb'))
