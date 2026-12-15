"""Which kind is each of today's balance falls? The coordinator's reader (round B's review, 2026-12-15). Read only, no ride.

Usage: python3 -I coordinator-falls.py <3.9z phase 2's runs folder: T/on/T1, T/on/T2 and C/on, big_s1 .. big_s5.jsonl>
Kinds, in this order: run-away (round B's R1); slow board (under 7.5 m/s through the water 0.2 s before the fall); quick topple (the lean
grows by 25 deg or more in the last half second); the rest. Leans are toward the side of the fall. Classes as 3.9z's.
"""
import collections, json, statistics as st, sys

count, listed = collections.Counter(), collections.defaultdict(list)
for group, kind in (('T1', 'T/on/T1'), ('T2', 'T/on/T2'), ('C', 'C/on')):
    for seed in (1, 2, 3, 4, 5):
        rides = {}
        for line in open(f'{sys.argv[1]}/{kind}/big_s{seed}.jsonl'):
            k = line[9:line.find('"', 9)]
            if k not in ('f', 'o', 'summary'):
                continue
            r = json.loads(line)
            if 'script' not in r:
                continue
            d = rides.setdefault((r['script'], r['wave']), {'f': {}, 'o': {}})
            if k == 'summary':
                d['end'] = r
            elif 'tS' in r and (k == 'o' or r.get('ph') == 'standing'):
                d[k][round(r['tS'] * 60)] = r
        for (script, wave), d in rides.items():
            if d.get('end') is None or d['end']['stand'] is None:
                continue
            t = d['end']['fellAfterStand']
            if t is None or t < 2 or d['end']['cause'] != 'balance':
                continue
            e, o, f = round(t * 60), d['o'], d['f']
            v = [f[q]['vW'] for q in f if e - 36 <= q <= e - 18 and f[q].get('at') == 1]
            if v and st.median(v) < 6:
                continue
            last = max(q for q in o if q in f)
            side = 1 if o[last]['bank'] > 0 else -1
            now, half = side * o[last]['bank'], side * o[last - 30]['bank']
            name = ('run-away' if half >= 35 else 'slow board' if f[last - 12]['vW'] < 7.5
                    else 'quick topple' if now - half >= 25 else 'the rest')
            count[name] += 1
            listed[name].append(f"{group} {script} seed {seed} wave {wave}: falls at {last / 60:.2f} s, lean {half:.0f} to {now:.0f} deg in the last 0.5 s, {f[last - 12]['vW']:.1f} m/s")
print(sum(count.values()), 'balance falls:', dict(count))
for name in ('quick topple', 'slow board', 'the rest'):
    print(f'\n{name}')
    print('\n'.join('  ' + x for x in listed[name]))
