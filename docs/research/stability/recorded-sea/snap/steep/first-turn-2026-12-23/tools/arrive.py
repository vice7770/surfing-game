"""When the wave catches the surfer up again after the first turn: the board has been on nearly flat water (< 6 deg) and the face under it passes 10 deg.
How fast it goes then, where its nose points, and whether the surfer is still up 1.5 s later."""
import json,sys,collections,statistics as st
rows=[]
for f in sys.argv[1:]:
    name=f.split('/')[-1].split('.')[0]; seed=int(''.join(c for c in name if c.isdigit()))
    for l in open(f):
        r=json.loads(l)
        if r['kind']!='approach' or not r['plan'] or r['plan'].get('push')==0: continue
        c=r['climb']; d=r['plan']['dir']; n=len(c); flat=False
        for i,x in enumerate(c):
            t=i*.1
            if t<1.2: continue
            if x[5]<6: flat=True
            if flat and x[5]>=10:
                later=[y for y in c[i:i+16]]; left=r['up']-t
                if x[3]<=.05: break                                   # already over
                fell=r['end']=='fell' and left<1.5
                if not fell and r['end']!='fell' and left<1.5: break    # the run ended too soon to say
                rows.append(dict(key=(seed,r['wave'],r['x'],d),name=name,plan=json.dumps(r['plan'],sort_keys=True),t=t,v=x[2],nose=x[0]*d,way=x[1]*d,lean=x[4]*d,ahead=x[6],r2=x[8],fell=fell,left=left,bar=x[3],share=x[11] if len(x)>11 else None,
                    top=max(y[5] for y in later),side='into' if c[-1][4]*d>0 else 'away')); break
print('arrivals',len(rows),'from',len({r['key'][:3] for r in rows}),'surfers; fell within 1.5 s',sum(r['fell'] for r in rows))
def table(name,f,edges):
    print(name)
    for a,b in zip(edges,edges[1:]):
        q=[r for r in rows if a<=f(r)<b]
        if q: print(f"  {a:>5} to {b:<5} n {len(q):>4} from {len({r['key'][:3] for r in q}):>2} surfers | up 1.5 s later {sum(not r['fell'] for r in q):>4} = {100*sum(not r['fell'] for r in q)/len(q):3.0f} % | fell into the wave {sum(r['fell'] and r['side']=='into' for r in q):>3}, away {sum(r['fell'] and r['side']=='away' for r in q):>3}")
table('speed as the face comes (m/s)',lambda r:r['v'],[0,3,4,5,6,7,8,9,12])
table('nose from straight in (deg, + = the way of the turn)',lambda r:r['nose'],[-90,-10,10,25,40,55,70,90,180])
table('steepest in the next 1.5 s (deg)',lambda r:r['top'],[0,15,20,25,30,40,90])
table('body lean then (deg, + into the wave)',lambda r:r['lean'],[-90,-15,-5,5,15,90])
print('speed by nose: up 1.5 s later / arrivals')
E=[0,4,5,6,7,8,12]; H=[-90,10,25,40,55,70,180]
print('        nose '+''.join(f"{a:>4}..{b:<4}" for a,b in zip(H,H[1:])))
for a,b in zip(E,E[1:]):
    print(f"  {a:>2} to {b:<2} m/s "+''.join((lambda q:f"{sum(not r['fell'] for r in q):>4}/{len(q):<4} " if q else '    -     ')([r for r in rows if a<=r['v']<b and h<=r['nose']<g]) for h,g in zip(H,H[1:])))
