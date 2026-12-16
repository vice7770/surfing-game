"""truth.py <rows.jsonl ...>: what the balance took for its ten states against what they were, in its own rides (rows `true`), and what each mistake did to the command (gain x mistake).
env T=lo,hi (s since the stick)"""
import json,sys,math,os,statistics as st
D=180/math.pi
names=['roll','rollrate','lean','leanrate','turn','slide','twist','trunk','anklelag','trunklag']; U=[D,D,D,D,D,D,D,D,D,1]
rows={}
for f in sys.argv[1:]:
    for l in open(f):
        if '"kind":"true"' not in l: continue
        d=json.loads(l); rows.setdefault((f,d['script'],d['wave']),[]).append(d)
wins=[(-0.2,0.3),(0.3,0.6),(0.6,1.0),(1.0,1.5),(1.5,3),(3,16)]
med=lambda a: st.median(a) if a else float('nan')
for title,key,est in (('the filter, 0.1 s ago','x6','e6'),('now, after the forecast','x','xh')):
    print('==',title,': middle mistake toward the turn (deg, deg/s, N m) [middle size]')
    print('since the stick   '+' '.join(n.rjust(13) for n in names))
    for lo,hi in wins:
        E=[[] for _ in range(10)]
        for (f,s,w),r in rows.items():
            sg=1 if s.endswith('R') else -1
            for d in r:
                if lo<=d['t']<hi and key in d:
                    for i in range(10): E[i].append(sg*(d[est][i]-d[key][i])*U[i])
        print(f'{lo:5.1f}..{hi:4.1f} n={len(E[0]):5d} '+' '.join((f'{med(e):6.1f}[{med([abs(x) for x in e]):4.1f}]').rjust(13) for e in E))
for q,nm,lim in ((0,'ankle, deg',D),(1,'trunk, N m',1)):
    print('== what each mistake now did to the command,',nm,': middle toward the turn [middle size]; then the sum, and the command sent')
    for lo,hi in wins:
        E=[[] for _ in range(10)]; T=[]; C=[]
        for (f,s,w),r in rows.items():
            sg=1 if s.endswith('R') else -1
            for d in r:
                if lo<=d['t']<hi:
                    tot=0
                    for i in range(10):
                        z=-d['k'][q][i]*(d['xh'][i]-d['x'][i])*lim; E[i].append(sg*z); tot+=z
                    T.append(sg*tot); C.append(sg*d['u'][q]*lim)
        print(f'{lo:5.1f}..{hi:4.1f}        '+' '.join((f'{med(e):6.1f}[{med([abs(x) for x in e]):4.1f}]').rjust(13) for e in E)+f' | {med(T):6.1f}[{med([abs(x) for x in T]):4.1f}] | {med(C):6.1f}[{med([abs(x) for x in C]):4.1f}]')
