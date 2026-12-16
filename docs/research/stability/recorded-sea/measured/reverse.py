"""reverse.py <label=root/arm,root/arm,…>…: the second half of a turn back, the reversal from a carve down the face back up it (the drive's mode 5 on): of the rides that came back <back> deg, how many come round again, how the others end
(off balance / out of speed: the median speed over the steps 36 to 18 before the fall under 6 m/s), the speed and slope at the throw-over, how long until the board rolls through flat on the water's level, the lowest reserve."""
import json,math,re,sys,os
from statistics import median
m=lambda z,n=1: ('%.*f'%(n,median(z))) if z else '-'
for a in sys.argv[1:]:
    lab,ps=a.split('=',1); T={}
    for p in ps.split(','):
        f=f'{p}/V/big_s4.jsonl'; R={};E={}
        for l in open(f):
            if not (l.startswith('{"kind":"ride"') or 'fellAfterStand' in l): continue
            d=json.loads(l)
            if d['kind']=='ride': R[(d['wave'],d['script'])]=d
            else: E[(d['wave'],d['script'])]=(d.get('fellAfterStand'),d.get('cause'))
        for k,d in R.items():
            if len(d['v'])<37 or d['v'][36]<4.5 or 'cm' not in d: continue
            if os.environ.get('LIKE') and not re.search(os.environ['LIKE'],k[1]): continue
            tag=re.search(r'c[^c]*$',k[1]).group(0); back,ret=(int(x.split('s')[0]) for x in tag.split('-')[1:])
            c=[int(x)%10 if x>=0 else -1 for x in d['cm']]; i0=next((i for i,x in enumerate(c) if x>=4),None)
            if i0 is None: continue
            s=1 if sum(d['h'][max(0,i0-30):i0+1])>=0 else -1; h=[s*x for x in d['h']]
            b=next((i for i in range(i0,len(h)) if h[i]<=2-back),None); t=next((i for i,x in enumerate(c) if x==5),None)
            if b is None or t is None: continue
            r=next((i for i in range(b,len(h)) if h[i]>=ret-2),None); fell,cause=E.get(k,(None,None)); e=T.setdefault(back,dict(n=0,r=0,bal=0,slow=0,still=0,v=[],vl=[],sl=[],up=[],q=[],tf=[],lowspeed=[]))
            e['n']+=1; e['sl'].append(d['sl'][t]); (e['v'] if r else e['vl']).append(d['v'][t]); e['q'].append(min(x for x in d['q'][t:t+90] if x is not None))
            u=next((i for i in range(t,len(h)) if s*d['r'][i]>=0),None)
            if u: e['up'].append((u-t)/60)
            if r: e['r']+=1
            elif fell is None: e['still']+=1
            else:
                z=d['v'][max(0,len(h)-36):len(h)-17]; slow=median(z)<6 if z else True; e['slow' if slow else 'bal']+=1; e['tf'].append((len(h)-t)/60); e['lowspeed'].append(d['v'][-1])
    for back,e in sorted(T.items()):
        print(f"{lab:10s} back {back}: {e['n']:2d} turned back that far | round again {e['r']:2d} | off balance {e['bal']} | out of speed {e['slow']} ({m(e['tf'])} s after it, at {m(e['lowspeed'])} m/s) | still up {e['still']} | thrown over at {m(e['v'])} (came round) / {m(e['vl'])} m/s (did not), slope {m(e['sl'],0)} | upright after {m(e['up'],2)} s | lowest reserve in 1.5 s {m(e['q'],2)}")
