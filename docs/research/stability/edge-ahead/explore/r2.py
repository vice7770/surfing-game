"""3.8g: the registered levels' rule (REGISTRATION §3.1): the key's median bias at each horizon over tS 1.0-2.0, ro-H and
ro-M pooled (r1.py's accuracy, pooled), and the levels it gives. usage: python3 -I r2.py <ro-H dir> <ro-M dir>"""
import os, statistics as st, sys
sys.argv, dirs = sys.argv[:1], sys.argv[1:]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r1.py')).read().replace('\nmain()\n', '\n')
g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r1.py'), '__name__': 'r1'}
exec(compile(src, 'r1.py', 'exec'), g)
T = {}
for d in dirs:
    for k, v in g['load'](d).items(): T[d + k] = v
for h in (25, 40):
    er, em = [], []
    for k, s in T.items():
        for i, r in s.items():
            if not (60 <= i <= 120) or not r.get('aOn'): continue
            j = i - 1 + round(h * 0.6)
            if j in s and 'roll' in s[j]: er.append(r[f'aR{h}'] - s[j]['roll'])
            if j in s and 'M' in s[j]: em.append(r[f'aM{h}'] - s[j]['M'])
    br, bm = st.median(er), st.median(em)
    R = 22 + (round(br) if abs(br) >= 1 else 0)
    M = 65 + (5 * round(bm / 5) if abs(bm) >= 5 else 0)
    print(f'tau {h / 100:.2f} s: roll bias {br:+.2f} deg (n {len(er)}), moment bias {bm:+.2f} N m (n {len(em)}) -> levels {R} deg, {M} N m')
