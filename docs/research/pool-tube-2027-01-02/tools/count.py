# python3 count.py <name prefix> …: the count by the written rules, from <prefix>-*.json beside this file (or given files).
# A written wave repeats to the digit, so one wave is counted; seen = the places tuned on (0 m to the side), unseen = 6 m to either side.
import json, sys, glob, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))

def rides_of(name):
    files = [name] if name.endswith('.json') else sorted(glob.glob(os.path.join(HERE, name + '-*.json')))
    rides, missed = [], []
    for f in files:
        d = json.load(open(f)); c = {k: i for i, k in enumerate(d['columns'])}
        for r in d['rides']:
            r['c'] = c; rides.append(r)
        missed += d['missed']
    return files, rides, missed

def line(rides, hold=20):
    if not rides: return 'no rides'
    stood = [r for r in rides if r.get('stand') is not None]
    # Seconds from standing (not from the jump up), as read.py counts them.
    held = [(r['fell'] if r.get('fell') is not None else r['rows'][-1][r['c']['t']]) - r['stand'] for r in stood]
    n = len(stood)
    if not n: return f'{len(rides)} rides, nobody stood'
    down = sum(1 for h in held if h < 5); up = sum(1 for h in held if h >= 9)
    cover = []
    for r in stood:
        rows, c = r['rows'], r['c']
        if len(rows) < 2: cover.append(0); continue
        step = (rows[-1][c['t']] - rows[0][c['t']]) / (len(rows) - 1)
        cover.append(sum(1 for x in rows if x[c['covered']]) * step)
    long1 = sum(1 for v in cover if v >= 1)
    keys = {tuple(round(v, 3) if v is not None else None for v in r['rows'][min(len(r['rows']) - 1, 20)][:4]) + (r.get('fell'),) for r in stood if r['rows']}
    return (f"{len(rides)} rides, {n} stood, {len(keys)} different | down by 5 s {down} = {100*down/n:.0f} % | up at 9 s {up} = {100*up/n:.0f} % | "
            f"middle {st.median(held):.1f} s, longest {max(held):.1f} s | covered at all {sum(1 for v in cover if v > 0)}, for 1 s {long1} = {100*long1/n:.0f} %, longest {max(cover):.1f} s")

for name in sys.argv[1:]:
    files, rides, missed = rides_of(name)
    print(f"{name}: {len(files)} files, {len(missed)} missed waves or places")
    print('  all      ', line(rides))
    seen = [r for r in rides if not r.get('along')]; unseen = [r for r in rides if r.get('along')]
    print('  seen     ', line(seen)); print('  not seen ', line(unseen))
    for f in sorted({r.get('from') for r in rides if r.get('from') is not None}, reverse=True):
        print(f"  from {f:>4} m", line([r for r in rides if r.get('from') == f]))
    for h in dict.fromkeys(r['hand'] for r in rides):
        print(f"  {h:12}", line([r for r in rides if r['hand'] == h]))
    why = {}
    for r in rides: why[r.get('cause') or 'still up'] = why.get(r.get('cause') or 'still up', 0) + 1
    print('  ended by', why)
