"""What gives out before a fall on the waves of waves.ts: python3 falls.py <regular expression on the name> <waves.jsonl> …
One line a fall: when the reserve first drops under 0.1 for good, and how lean, asked lean, roll, push, ankles, load, speed and slip stood then and 0.3 s before."""
import json, re, sys
pat = re.compile(sys.argv[1])
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] == 'sea': c = {k: i for i, k in enumerate(r['columns'])}; sea = r['swell'][0] + str(r['seed']); continue
        if r['kind'] != 'ride' or r['fell'] is None or not pat.search(r['name']) or not r['rows']: continue
        rows = r['rows']; g = lambda q, k: q[c[k]]
        i = len(rows) - 1
        while i > 0 and g(rows[i], 'reserve') < .1: i -= 1
        a, b = rows[max(0, i - 18)], rows[i]
        say = lambda q: f"lean {g(q, 'lean'):3.0f} of {g(q, 'asked'):3.0f} asked, roll {g(q, 'roll'):3.0f}, push {g(q, 'press'):4.0f}, ankles {g(q, 'rest'):5.1f}, load {g(q, 'load'):.2f}, pull {g(q, 'pull'):5.2f}, {g(q, 'through'):4.1f} m/s, slip {g(q, 'slip'):4.0f}, reserve {g(q, 'reserve'):.2f}"
        print(f"{sea} wave {r['wave']} {r['name']}: falls {r['fell']:.2f} s ({r['cause']})\n    {g(a, 't'):.2f} s {say(a)}\n    {g(b, 't'):.2f} s {say(b)}")
