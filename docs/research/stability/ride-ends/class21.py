"""class21.py <rides.pickle> <score2.jsonl> <score3.jsonl> <new|today> : the classes of REGISTRATION.md for every ride with a turn. As a module: rides(...) gives one record a ride."""
import json,sys,collections
from base21 import *
def newgame(h):                 # the 18 hands in the game that comes next
    f=family(h); return (f=='R2' and '+' not in h) or (f in('L2','pump') and h.endswith('+path'))
def todays(h): return '+' not in h
def scores(f):
    return {(d['z'],d['sea'],d['wave'],d['hand']):d for d in map(json.loads,open(f))}
def lastway(v,share=.2):
    """the last moment with a way out, and how many of the moments after it could not be judged"""
    t=None; un=0
    for a,n,k,m in v:
        if a<.2-1e-6: continue
        if n>=8 and k/n>=share-1e-9: t=a; un=0
        elif n<8: un+=1
    return t,un
def rides(pick,s2,s3,keep):
    COLS,R,W=load(pick); assert [{'throughWater':'through','feetWanted':'want'}.get(c,c) for c in COLS]==CN; S2,S3=scores(s2),scores(s3); WH=whites(W,R); out=[]
    for k in sorted(R):
        h=k[3]; a=stick(h)
        if a is None or not keep(h) or h.startswith('straight') or 't' in h.split('+')[0].split('-')[1]: continue
        g=R[k]; e=g['end']; T=life(e); P=g['p']; I=sorted(P); r=dict(key=k,wave=k[:3],size=k[0],hand=h,fam=family(h),at=a,T=T,cause=e['cause'],test=g.get('test'),lostby=e['lost'] is not None and T==e['lost'])
        if T is None or T>5.15 and pick.startswith('next11'): r['T']=None; out.append(r); continue
        ew=WH.get(k[:3])
        def row(t,back=True):
            i=round(t*20)
            for j in range(0,8):
                if i-j in P: return i-j
            return None
        def lead(i):
            ed=edge(ew,P[i][0]); return None if ed is None else g['XZ'][i][0]-ed
        t2,u2=lastway(S2[k]['v']); t3,u3=lastway(S3[k]['v']); r.update(t2=t2,t3=t3,un2=u2)
        i0=I[0] if t2 is None else next((i for i in I if P[i][0]>t2+1e-6),I[-1]); p=P[i0]; r['at_lost']=i0
        t47=next((P[i][0] for i in I if P[i][0]>=a and P[i][3]>=47),None)
        over=t47 is not None and any(P[i][7]<10 for i in I if t47<P[i][0]<=p[0])
        r.update(t47=t47,over=over,u=p[2],v=p[1],D=g['own'][i0][0],c=g['own'][i0][1],lead=lead(i0),slope=p[C['slopeBeach']],lean=p[7],nose=p[3],load=p[10],stick=p[25],hi=p[18],tl=p[0])
        # white water at the board then, or within a quarter of a second
        tc=None; spell=None; gap=0
        for i in I:
            w=P[i][19]
            if w is not None and w>=.15:
                if spell is None: spell=P[i][0]
                gap=0
            else:
                gap+=1
                if gap>2: spell=None
            if P[i][0]>=p[0]-1e-6 and P[i][0]<=p[0]+.25+1e-6 and w is not None and w>=.15: tc=spell; break
        r['tc']=tc
        if r['lostby']: c='crest by'
        elif tc is not None:
            ic=row(tc); L=lead(ic); r['leadc']=L; c='white'; r['sub']='unknown' if L is None else 'side' if L>-3 else 'behind'
        elif p[0]>=a and not over and p[2]>=6: c='first turn'
        elif p[2]<6: c='slow'; r['sub']='level' if (p[C['slopeBeach']] or 0)<5 else 'crest'
        else: c='other'; r['sub']='before the stick' if p[0]<a else 'after the turn, fast'
        r['cls']=c
        # one second before the end
        i1=row(T-1) if T>=1 else None; r['b1']=None if i1 is None else (P[i1][1],P[i1][2],g['own'][i1][0],lead(i1),P[i1][C['slopeBeach']],P[i1][3],P[i1][25])
        # the older census's rule
        iT=I[-1]; LT=lead(iT); w5=[P[i][19] or 0 for i in I[-10:]]
        r['old']='first turn' if T<2.5 else 'white' if (LT is not None and abs(LT)<=3) or max(w5)>.5 else 'slow' if r['b1'] and r['b1'][0]<6.5 else 'rest'
        last=[P[i][25] for i in I if P[i][0]>T-1]; r['sticks']=last
        out.append(r)
    return out
ORDER=['first turn','white','slow','crest by','other']
if __name__=='__main__':
    X=rides(sys.argv[1],sys.argv[2],sys.argv[3],newgame if sys.argv[4]=='new' else todays)
    N=len(X); D=[r for r in X if r['T'] is not None]; print(N,'rides,',len(D),'down |',len({r['wave'] for r in X}),'waves')
    for z in('all','B','M'):
        d=[r for r in D if z in('all',r['size'])]; n=sum(z in('all',r['size']) for r in X); print(f'\n== {z}: {len(d)} of {n} down')
        for c in ORDER:
            q=[r for r in d if r['cls']==c]
            if not q: continue
            b=[r['b1'] for r in q if r['b1']]
            print(f"{c:11s} {len(q):3d} ({100*len(q)/len(d):.0f} %) on {len({r['wave'] for r in q}):2d} waves | "+', '.join(f"{f} {sum(r['fam']==f and r['at']<1 for r in q)}+{sum(r['fam']==f and r['at']>=1 for r in q)}" for f in('R2','L2','pump'))+f" | sub {dict(collections.Counter(r.get('sub') for r in q))} | 1 s before: v {med([x[0] for x in b]):.1f} through {med([x[1] for x in b]):.1f} own {med([x[2] for x in b]):.1f} white {med([x[3] for x in b]):.0f} slope {med([x[4] for x in b]):.0f} | lost {med([r['T']-(r['t2'] or .2) for r in q]):.2f} s before the end ({quant([r['T']-(r['t2'] or .2) for r in q],.1):.2f} to {quant([r['T']-(r['t2'] or .2) for r in q],.9):.2f}), at {med([r['t2'] or .2 for r in q]):.2f} s | 3 s: {med([r['T']-(r['t3'] or .2) for r in q]):.2f} at {med([r['t3'] or .2 for r in q]):.2f} | end at {med([r['T'] for r in q]):.2f}")
        print('older rule:',dict(collections.Counter(r['old'] for r in d)))
    print('\nmine x older'); t=collections.Counter((r['cls'],r['old']) for r in D); [print('  ',c,{o:t[c,o] for o in('first turn','white','slow','rest') if t[c,o]}) for c in ORDER]
    print('moments after the last way out that could not be judged:',sum(1 for r in D if r['un2']>3),'rides with more than three')
