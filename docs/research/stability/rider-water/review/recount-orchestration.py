"""The orchestration's own recount of 3.9z's fall classes (registration section 3), from the raw rows only.
Usage: python3 -I recount.py <rows dir> <drive,drive,...>"""
import json, os, statistics, sys
ROWS, DRIVES = sys.argv[1], sys.argv[2].split(',')
summ = {}
for name in sorted(os.listdir(ROWS)):
    if not (name.startswith('big_s') and name.endswith('.jsonl')): continue
    seed = int(name[5:].split('.')[0])
    with open(os.path.join(ROWS, name)) as fh:
        for line in fh:
            if line.startswith('{"kind":"summary"'):
                r = json.loads(line)
                if r['script'] in DRIVES: summ[(r['script'], seed, r['wave'])] = r
need = {k: s['fellAfterStand'] for k, s in summ.items() if s.get('stand') is not None and s.get('fellAfterStand') is not None and 2.0 <= s['fellAfterStand'] <= 8.0}
vw = {k: [] for k in need}
for name in sorted(os.listdir(ROWS)):
    if not (name.startswith('big_s') and name.endswith('.jsonl')): continue
    seed = int(name[5:].split('.')[0])
    with open(os.path.join(ROWS, name)) as fh:
        for line in fh:
            if not line.startswith('{"kind":"f"'): continue
            r = json.loads(line)
            k = (r.get('script'), seed, r.get('wave'))
            if k not in need or r.get('tS') is None or r.get('at') != 1: continue
            f = need[k]
            if f - 0.6 - 1e-9 <= r['tS'] <= f - 0.3 + 1e-9: vw[k].append(r['vW'])
for d in DRIVES:
    cls = {'last': 0, 'take-off': 0, 'stall': 0, 'balance': 0, 'other': 0}
    stands = 0
    for k, s in summ.items():
        if k[0] != d or s.get('stand') is None: continue
        stands += 1
        f = s.get('fellAfterStand')
        if f is None: cls['last'] += 1
        elif f < 2.0: cls['take-off'] += 1
        elif f <= 8.0 and vw.get(k) and statistics.median(vw[k]) < 6.0: cls['stall'] += 1
        elif s.get('cause') == 'balance': cls['balance'] += 1
        else: cls['other'] += 1
    print(f'{d:<18} stands {stands:>3}  ' + '  '.join(f'{c} {n}' for c, n in cls.items()))
