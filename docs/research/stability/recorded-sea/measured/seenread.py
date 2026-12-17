"""seenread.py <run/arm> [from to]: how well the balance's picture foretells a press's ride (rows `seen` and `slopes` of ../seen.ts), by the press, over the presses' `t` in [from, to) s (0.5 to 1.1).
 Signs: + toward the wave's side (the side the surfer turned from is the same for both ways). 0.1 s ahead: the middle of |picture - ride|, the middle of picture - ride, and of |no change - ride|.
 One tick: the columns of the four accelerations, ride against picture, middles over the rows."""
import sys,json,glob,statistics as st
D=57.29578
run=sys.argv[1]; a,b=(float(sys.argv[2]),float(sys.argv[3])) if len(sys.argv)>3 else (0.5,1.1)
seen={}; slopes={}; starts={}
for f in sorted(glob.glob(f'{run}/*/big_s*.jsonl')):
    for l in open(f):
        if '"kind":"seen"' in l[:60] or '"kind":"slopes"' in l[:60]:
            d=json.loads(l); d['sea']=f[-8:]; (seen if d['kind']=='seen' else slopes).setdefault(d['id'],[]).append(d)
side=lambda d: 1 if d['script'].split('-')[2][3]=='L' else -1
N=['roll','roll rate','lean','lean rate','yaw rate','slide']; med=lambda v: (lambda w: st.median(w) if w else float('nan'))([q for q in v if q is not None])
for i in sorted(seen):
    R=[d for d in seen[i] if a<=d['t']<b]
    if not R: continue
    print(f"{i:8s} {len(R):4d} rows of {len({(d['sea'],d['script'],d['wave']) for d in R})} starts, body {med([d['at'][0] for d in R]):+.2f} m from the board's middle | "+', '.join(f"{n} {med([abs(d['z'][k]-d['y'][k])*D for d in R]):.1f} ({med([(d['z'][k]-d['y'][k])*D*side(d) for d in R]):+.1f}; still {med([abs(d['x'][k]-d['y'][k])*D for d in R]):.1f})" for k,n in enumerate(N)))
C=['roll','rollrate','lean','leanrate','yawrate','slide','twist','trunk','lagA','lagT','uA','uT']; Q=['roll acc','lean acc','yaw acc','slide rate']
for q,n in enumerate(Q):
    print('\n'+n+' by: '+' '.join(f'{c:>13s}' for c in C))
    for i in sorted(slopes):
        R=[d for d in slopes[i] if a<=d['t']<b]
        if R: print(f'{i:8s}{len(R):4d} '+' '.join(f"{med([d['a'][q][j] for d in R]):6.1f}/{med([d['p'][q][j] for d in R]):6.1f}" for j in range(12)))
