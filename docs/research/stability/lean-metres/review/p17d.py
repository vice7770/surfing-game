"""Does the board's roll passing a level predict the balance falls, inside or after the steer? Per run (Big s1-3, the turn
scripts of each stance), each ride's largest roll toward the steer over tS 1.0 to min(fall - 0.25 s, END), and whether it
falls by balance before END. Rides that fall before tS 1.0 + 0.25 or are cut are left out; the s1 w9 rides apart."""
import json, sys, os, collections
END = float(os.environ.get('END', 3.5))
LEVELS = [20, 25, 30]
for d in sys.argv[1:]:
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    mx = collections.defaultdict(lambda: -99.0)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[1] not in ('left', 'right'): continue
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'; r = L.get(k)
            if not r: continue
            lim = min(END, r['fellAt'] - 0.25) if r['fell'] else END
            if 1.0 <= x['tS'] <= lim:
                g = 1 if p[1] == 'left' else -1
                mx[k] = max(mx[k], g * x['roll'])
    for stance in ('none', 'compress', 'crouch'):
        rows = []
        for k, r in L.items():
            if k.split(':')[3] != stance or k.split(':')[4] not in ('left', 'right') or ':s1:w9:' in k: continue
            if not r['stood'] or (r['fell'] and r['fellAt'] < 1.25) or r['cut'] or k not in mx: continue
            rows.append((mx[k], r['fell'] and r['cause'] == 'balance' and r['fellAt'] < END))
        if not rows: continue
        cells = []
        for lv in LEVELS:
            a = [f for m, f in rows if m >= lv]; b = [f for m, f in rows if m < lv]
            cells.append(f'max roll >= {lv}: {sum(a)}/{len(a)} fall, < {lv}: {sum(b)}/{len(b)}')
        print(f'{d.rsplit("/",1)[-1]:12s} {stance:8s} n {len(rows)} | ' + ' | '.join(cells))
