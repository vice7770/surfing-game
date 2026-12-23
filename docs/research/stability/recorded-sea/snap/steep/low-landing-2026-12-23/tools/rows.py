"""One surfer's rides side by side, every tenth of a second. python3 -I rows.py <file> <wave> <x> <dir> <stance> <t0> <from> <seconds> arm arm …"""
import json, sys
f, wave, x, d, stance, t0, fr, S = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5], float(sys.argv[6]), float(sys.argv[7]), float(sys.argv[8])
arms = sys.argv[9:]
for l in open(f):
    r = json.loads(l)
    if r['kind'] != 'approach' or not r['plan']: continue
    p = r['plan']
    if r['wave'] != wave or r['x'] != x or p['dir'] != d or (p.get('stance') or 'R2') != stance or p['t0'] != t0 or p.get('from', .2) != fr or r['face'] not in arms: continue
    print(f"\n{r['face']}: {r['end']} {r['up']:.2f} s\n   t   nose speed  bar  lean  roll  feet  load share stick R2  slope up/down  air")
    for i, c in enumerate(r['climb'][:int(S * 10) + 1]):
        print(f"{i/10:4.1f} {d*c[0]:6.1f} {c[2]:5.1f} {c[3]:5.2f} {d*c[4]:5.1f} {-d*c[16]:5.1f} {-1000*d*c[14]:5.0f} {c[15]:5.2f} {c[11]:5.2f} {c[7]:5.2f} {c[8]:4.2f} {c[5]:5.1f} {c[17]:6.2f} {c[19]:5.2f}")
