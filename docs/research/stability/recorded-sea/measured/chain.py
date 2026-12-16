"""chain.py <script part> <from> <to> <step> <label=rows with told.log>…: the chain from the stick to the turn, by seconds after the STICK changes side in the cutback's turn back (phase 4). Middle ride; + = the new side. deg, deg/s, m/s."""
import json,os,sys
from statistics import median
D=57.29577951308232
part=sys.argv[1]; a,b,st=[float(z) for z in sys.argv[2:5]]
for lab in sys.argv[5:]:
    name,f=lab.split('=',1); rides={}; rows={}
    for l in open(f):
        if l.startswith('{"kind":"true"'):
            d=json.loads(l); d['t']-=61/60  # the tick log's clock runs 61 ticks ahead of the ride row's
            if part in d['script'] and (not os.environ.get('WAVE') or str(d['wave'])==os.environ['WAVE']): rows.setdefault((d['wave'],d['script']),[]).append(d)
        elif l.startswith('{"kind":"ride"') and part in l[:200]:
            d=json.loads(l)
            if 'cm' in d: rides[(d['wave'],d['script'])]=d
    cut={}
    for k,d in rides.items():
        c=[int(x)%10 if x>=0 else -1 for x in d['cm']]; i4=next((i for i,x in enumerate(c) if x==4),None)
        if i4 is None or k not in rows: continue
        s=1 if d['st'][min(i4+30,len(d['st'])-1)]>0 else -1
        i=next((i for i in range(i4,len(d['st'])) if s*d['st'][i]>0.02),None)
        if i is None: continue
        cut[k]=(i/60,s,i4/60,d)
    if not cut: print(name,'has no turn back with a tick log',len(rides),len(rows)); continue
    print(f"\n{name}: {len(cut)} turns back; the stick comes over {median(v[0]-v[2] for v in cut.values()):.2f} s after the order")
    print('after  n | stick | asked plan lean  rate | plan roll  roll  on water | plan nose  nose | turned | speed | ahead | place load | face falls')
    t=a
    while t<=b+1e-9:
        got=[]
        for k,(t0,s,_,d) in cut.items():
            r=min(rows[k],key=lambda q:abs(q['t']-t0-t)); i=int(round((t0+t)*60)); i0=int(round(t0*60))
            if abs(r['t']-t0-t)>0.012 or i>=len(d['h']) or i<0 or d['h'][i] is None: continue
            # the stick's side: + = right in `x`, the stick's own sign is the other way round (+ = left)
            sg=-s
            cp=(d.get('cp') or [None]*(i+1))[i] if i<len(d.get('cp') or []) else None
            ld=(d.get('ld') or [None]*(i+1))[i] if i<len(d.get('ld') or []) else None
            got.append([s*d['st'][i],sg*r['at'][3]*D,sg*r['ax'][2]*D,sg*r['x'][2]*D,sg*r['x'][3]*D,sg*r['ax'][0]*D,sg*r['x'][0]*D,sg*r['x'][0]*D+sg*r['w']['cs'],sg*r['ax'][4]*D,sg*r['x'][4]*D,s*(d['h'][i]-d['h'][max(0,i0)]),d['v'][i],d['ah'][i] if d['ah'][i] is not None else 0,(sg*cp[0] if cp else float('nan')),(ld if ld is not None else float('nan')),-sg*r['w']['cs']])
        if len(got)>=int(os.environ.get('LEAST','3')):
            m=[median([z for z in c if z==z] or [float('nan')]) for c in zip(*got)]
            print('%5.2f %2d | %+5.2f | %+4.0f %+4.0f %+4.0f  %+5.0f |   %+4.0f  %+4.0f   %+4.0f    |  %+4.0f   %+4.0f  | %+5.0f  | %4.1f  | %4.1f  | %+5.3f %4.2f | %+4.0f'%((t,len(got))+tuple(m)))
        t+=st
