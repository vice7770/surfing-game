# Compress on the ride address (3.9z phase 2's control, fastRail on): every ride's end, by class, when it came against the
# stick, and the speed and lean just before. One fall counted once where drives share the ride (T: left = rev until tS 2).
import json, glob, statistics as st, collections
S = "<scratch>"; med = lambda v: round(st.median(v), 1) if v else None
def load(d):
    R = {}
    for fn in sorted(glob.glob(d + '/*.jsonl')):
        sw = fn.split('/')[-1][:-6]
        for l in open(fn):
            if l.startswith('{"kind":"f",') or l.startswith('{"kind":"summary"') or l.startswith('{"kind":"o",'):
                r = json.loads(l)
                if 'script' not in r: continue
                e = R.setdefault((sw, r['script'], r['wave']), {'f': [], 'o': [], 's': None})
                if r['kind'] == 'summary': e['s'] = r
                else: e[r['kind']].append(r)
    return {k: e for k, e in R.items() if e['s'] and e['s']['stand'] is not None}
def cls(e):
    s = e['s']; t = s['fellAfterStand']
    if t is None or t >= 8: return 'lasting', t
    if t < 2: return 'takeoff', t
    v = [r['vW'] for r in e['f'] if t - 0.6 <= r['tS'] <= t - 0.3]
    if v and st.median(v) < 6: return 'stall', t
    return ('balance' if s['cause'] == 'balance' else 'other:' + str(s['cause'])), t
for name, d, sc in (('T1', S + '/39z/p2/runs/T/on/T1', None), ('T2', S + '/39z/p2/runs/T/on/T2', None), ('C', S + '/39z/p2/runs/C/on', None)):
    R = load(d); C = collections.defaultdict(collections.Counter); n = collections.Counter(); info = collections.defaultdict(list)
    for (sw, s, w), e in R.items():
        c, t = cls(e); C[s][c] += 1; n[s] += 1
        if c == 'balance':
            p = next((r['tS'] for r in e['f'] if r['st'] != 0), None)
            lastst = next((r['tS'] for r in reversed(e['f']) if r['st'] != 0), None)
            v = [r['vW'] for r in e['f'] if t - 0.6 <= r['tS'] <= t - 0.3]
            info[s].append((round(t - p, 2) if p is not None else None, round(st.median(v), 1) if v else None))
        if c == 'takeoff':
            p = next((r['tS'] for r in e['f'] if r['st'] != 0), None); info[s + ' takeoff'].append((round(t, 2), p is not None and p <= t))
    print('==', name)
    for s in sorted(C): print('  ', s, n[s], dict(C[s]), '| balance falls: after the press', med([a for a, b in info[s] if a is not None]), 's, speed', med([b for a, b in info[s] if b]), 'm/s;', sum(1 for a, b in info[s] if b and b >= 10.7), 'of', len(info[s]), 'at 10.7+ | takeoffs after the press:', sum(1 for a, b in info[s + ' takeoff'] if b), 'of', len(info[s + ' takeoff']))
