"""Summarise tilt.ts and track.ts JSONL. Invoke with filenames from the project root."""
from collections import defaultdict
from pathlib import Path
import math,sys,statistics as st,csv,json
here=Path(__file__).parent
def save(name,rows):
    with (here/name).open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

def tilt(rows):
    groups=defaultdict(list)
    for r in rows: groups[r['speed'],r['tilt'],r['stance'],r['settle']].append(r)
    print('releases',len(rows),'max lean / speed error',max(abs(r['release']-r['ask']) for r in rows),max(abs(r['v']-r['speed']) for r in rows))
    print('seen error (p50,max)',st.median(abs(r['vSeen']-r['speed']) for r in rows),max(abs(r['vSeen']-r['speed']) for r in rows))
    table=[]
    for (v,t,s,start),q in groups.items():
        q.sort(key=lambda r:r['ask'])
        assert len({r['ask'] for r in q})==len(q)
        def through(test):
            last=0
            for r in q:
                if not test(r):break
                last=r['ask']
            return last
        up=through(lambda r:r['up']!=None)
        successes=[r['ask'] for r in q if r['up']!=None]
        best=max(successes,default=0)
        edge=next((r for r in q if r['ask']==up),None)
        angle=math.degrees(math.atan(v*v/(4.5*9.81)))
        table.append(dict(speed=v,tilt=t,stance=s,settled_s=start,n=len(q),minTest=q[0]['ask'],maxTest=q[-1]['ask'],
          continuousUp=up,deepestUp=best,plumbCurve=round(angle,2),
          normalCurve=round(angle-t,2),releaseRail=edge and edge['rail'],momentNm=edge and edge['residual'],
          results=','.join(str(r['ask'])+('+' if r['up']!=None else '-') for r in q)))
    save('starts.csv',table)
    cells=[]
    for (v,t,s) in dict.fromkeys((v,t,s) for v,t,s,_ in groups):
        x=[r for r in rows if (r['speed'],r['tilt'],r['stance'])==(v,t,s)]
        counts={a:sum(r['up']!=None for r in x if r['ask']==a) for a in sorted(set(r['ask'] for r in x))}
        lo=max((a for a,n in counts.items() if n==2),default=None)
        hi=min((a for a,n in counts.items() if n<2),default=None)
        plumb=math.degrees(math.atan(v*v/(4.5*9.81)))
        cells.append(dict(speed=v,tilt=t,stance=s,rides=len(x),both=lo,firstMiss=hi,upAtMiss=counts.get(hi),
            plumb=round(plumb,2),normal=round(plumb-t,2),trials=' '.join(f'{a}°={n}/2' for a,n in counts.items())))
    save('tilt.csv',cells)
    for v in (5,7,9):
        for t in (0,6,10,-6,-10):
            print(v,t,*[(r['stance'],r['both'],r['firstMiss'],r['upAtMiss']) for r in cells if (r['speed'],r['tilt'])==(v,t)])
    for t in (None,0,6,10,-6,-10):
        g=[r for r in cells if (r['tilt']==t if t!=None else r['tilt']!=0) and r['both'] and r['firstMiss']]
        if not g:continue
        err=[r['plumb']-(r['both']+r['firstMiss'])/2 for r in g]
        print('tilt',t,'n',len(g),'mean abs plumb/normal',*(round(st.mean(abs(r[b]-(r['both']+r['firstMiss'])/2) for r in g),2) for b in ('plumb','normal')),
            'median error',st.median(err),'range',min(err),max(err))
    for k in ['deepestUp']:
        print(k)
        for v in sorted(set(r['speed'] for r in table)):
            for t in (0,6,10,-6,-10):
                out=[]
                for s in ['stand','crouch','compress']:
                    out.append('/'.join(str(r[k]) for r in table if (r['speed'],r['tilt'],r['stance'])==(v,t,s)))
                print(v,t,*out)
        for t in (None,0,6,10,-6,-10):
            g=[r for r in table if (r['tilt']==t if t!=None else r['tilt']!=0) and r[k]>0]
            if not g:continue
            errors=[r['plumbCurve']-r[k] for r in g]
            print(t,len(g),'mean abs plumb/normal',*(round(st.mean(abs(r[b]-r[k]) for r in g),2) for b in ('plumbCurve','normalCurve')),
                'median error',st.median(errors),'range',min(errors),max(errors))
    print('gaps',sum(r['continuousUp']!=r['deepestUp'] for r in table))
def track(rows):
    # The board's path in plan view. Unwrap the velocity angle and integrate distance.
    # Fixed window from stick onset, before any differences in time of fall.
    pairs=defaultdict(dict)
    for r in rows:
        path=r['track']
        pairs[r['arm'],r['speed'],r['hands'],r['out']][r['amount']]=r
    out=[]
    for (arm,v,s,d),p in pairs.items():
        line=dict(arm=arm,speed=v,stance=s,duration=d)
        for a,label in ((.75,'three'),(1,'full')):
            r=p[a]
            x=r['track'][:60]
            vel=[complex(z[2],z[1]) for z in x]
            angle=math.atan2(vel[-1].imag,vel[-1].real)
            length=sum(map(abs,vel))/60
            line.update({label+'_'+k:z for k,z in dict(frames=len(x),turn=round(math.degrees(angle),3),radius=round(length/angle,4),
              pull=r['b3'],peakAsk=round(max(z[4] for z in x),3),peakLean=round(max(z[8] for z in x),3),fell=r['fell']).items()})
        out.append(line)
    save('track.csv',out)
    for arm in set(r['arm'] for r in out):
        for v in [6,8,10]:
            g=[r for r in out if r['speed']==v and r['arm']==arm and min(r['three_frames'],r['full_frames'])==60]
            if not g: continue
            print(arm,v,len(g),'full tighter',sum(r['full_radius']<r['three_radius'] for r in g))
            for k in ['radius','turn','pull','peakAsk','peakLean']:
                print(k,*(st.median(r[z+'_'+k] for r in g) for z in ('three','full')))
for name in sys.argv[1:]:
    rows=list(map(json.loads,open(name)))
    (track if 'track' in rows[0] else tilt)(rows)
