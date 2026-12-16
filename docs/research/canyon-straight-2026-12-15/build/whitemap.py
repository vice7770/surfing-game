"""whitemap.py <rows> [wave index...]: persist.py's waves on the start peak's arm drawn as a map: a line a reading (0.5 s), a letter a column
(every 5 m, from the tip at -112 on the right to -195 on the left): '.' the crest there has not broken yet, 'W' white on it, '-' no white
on it after it broke, ' ' no crest read. With the crest's distance from the beach at the tip."""
import json,sys
p=sys.argv[1]; pick=[int(a) for a in sys.argv[2:]]
cfg=None; rows=[]
for l in open(p):
    if l.startswith('{"kind":"config"'): cfg=json.loads(l)
    elif l.startswith('{"kind":"line"'): rows.append(json.loads(l))
xs=cfg['xs']; x0=cfg['x0']; col=lambda x:int(round(x-x0)); i0=xs.index(min(xs,key=lambda x:abs(x+112)))
arm=[i for i,x in enumerate(xs) if -195<=x<=-112]
waves=[]
for r in rows:
    for c in r['cols'][i0]:
        L={i0:c}; z=c[0]
        for i in range(i0-1,-1,-1):
            k=[q for q in r['cols'][i] if abs(q[0]-z)<=5]
            if not k: break
            b=min(k,key=lambda q:abs(q[0]-z)); L[i]=b; z=b[0]
        best=None
        for w in waves:
            dt=r['t']-w[-1][0]
            if 0<dt<=1.6:
                v=(c[0]-w[-1][1][i0][0])/dt
                if 1<v<10 and (best is None or abs(v-5.5)<best[0]): best=(abs(v-5.5),w)
        (best[1] if best else waves.append([]) or waves[-1]).append((r['t'],L,r['white'],r['drawn']))
waves=[w for w in waves if len(w)>=6 and w[0][1][i0][0]<=-150 and max(q[1][i0][1] for q in w)>=0.6]
for n,w in enumerate(waves):
    if pick and n not in pick: continue
    print('wave %d, first seen %.1f s'%(n,w[0][0]))
    first={}
    for t,L,wh,dr in w:
        zt=L[i0][0]
        if zt>-40 or zt<-150: continue
        line=''
        for i in arm:
            if i not in L: line+=' '; continue
            z=L[i][0]; on=wh[col(xs[i])] is not None and -3<=wh[col(xs[i])]-z<=9
            if on: first.setdefault(i,t)
            line+='W' if on else ('-' if i in first else '.')
        print('  %6.1f s  %4.0f m  %s'%(t,-zt,line))
