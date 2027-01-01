# the count of the chance hands (`../plans/planschance.py`): each push of the stick, two games beside each other in the same hands.
# chance.py log BENCH.mjs: adds what `LineSnap` knows to the lines MOVE=1 writes in a built `../../wall-glide/tools/ride.ts`: without it the throws from the line can't be told from the other Snap's.
# chance.py count HANDS RUN[,RUN] PUSHES.json [...]: HANDS is a name for the wave, RUN a ride file without its ending (OUT of the bench), one with both games or one each; the arms are `always` and `throw`. Several triples are added up.
# A throw from the line that is given no strength (a tall surfer on a board faster than LINE_SNAP.none) is the stick's own turn and counts as none.
# Down: within 2 s of the push's begin, of the pushes begun standing and ridden that long. Nose: toward the stick's side, degrees, 1 s after the begin, of those still up. Quickest: deg/s over 0.2 s in that second, the middle one.
import collections,json,re,sys
import numpy as np

KNOWS = ', m.throws ?? 0, m.own ? 1 : 0, m.due ? 1 : 0, m.turn ?? 0, m.over ?? 0, Math.round((m.from ?? 0) * 100) / 100, Math.round((m.part ?? 1) * 100) / 100, m.shows ?? 0, m.theirs ? 1 : 0, m.gave ? 1 : 0'
# the columns of a line: t, then the Snap's side, turned, low, up, climb, straight, and the first of the ones above
SIDE,THROWS = 1,7

def log(bench):
    s=open(bench).read(); a='m.straight ? 1 : 0'
    if KNOWS in s: return print('has it already')
    i=s.find(a)
    if i<0 or not re.match(r'\s*\],\s*list = r\.move \?\?= \[\]',s[i+len(a):]): sys.exit('the line of MOVE=1 looks different now')
    open(bench,'w').write(s[:i+len(a)]+KNOWS+s[i+len(a):])

def load(run):
    L=[json.loads(l) for l in open(run+'.jsonl')]; C=L[0]['columns']; c={n:i for i,n in enumerate(C)}; A=np.memmap(run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    return [(r,A[r['at']:r['at']+r['count']],c) for r in L if r.get('kind')=='ride' and '|' in r['name']]
def nose(X,c):
    x,y,z,w=[X[:,c[k]].astype(float) for k in ('qx','qy','qz','qw')]
    return np.degrees(np.unwrap(np.arctan2(2*(x*z+w*y),1-2*(x*x+y*y))))
def at(X,c,t): return min(len(X)-1,int(np.searchsorted(X[:,c['t']],t-1e-3)))
def quickest(X,c,t0,side,fell):
    a,b=at(X,c,t0),at(X,c,min(t0+1,(1e9 if fell is None else fell)-.02))
    if b-a<14: return np.nan
    n=nose(X,c)[a:b+1]; return float((side*(n[12:]-n[:-12])/.2).max())
def begins(moves):
    """every throw: when, whose, its side, and the line it stands in"""
    out=[]
    for i,m in enumerate(moves):
        p=moves[i-1] if i else [0]*len(m); line=m[THROWS]!=0
        if m[SIDE] and (p[SIDE]!=m[SIDE] or line!=(p[THROWS]!=0)): out.append((m[0],'line' if line else 'other',-m[SIDE],i))
    return out

def count(sets):
    R={}; P=[]; late=[]
    for wave,runs,pushes in sets:
        hands=json.load(open(pushes))['hands']; D={(r['name'],r['arm']):(r,X,c) for one in runs.split(',') for r,X,c in load(one)}
        for name,ps in hands.items():
            stance,button=name.split()[1],name.split('|')[1].split()[0]
            for arm in ('always','throw'):
                if (name,arm) not in D: continue
                r,X,c=D[(name,arm)]; n=nose(X,c); fell=r['fell']; end=float(X[-1,c['t']])
                thrown=begins(r.get('move',[])) if arm=='always' or 'move' in r else []
                for j,p in enumerate(ps):
                    t0=p['begins']; side=-p['side']; over=min(t0+p['lasts'],ps[j+1]['begins'] if j+1<len(ps) else 99)
                    if (fell is not None and fell<=t0) or t0>end-.05: continue
                    down=fell is not None and fell<t0+2
                    if not down and end<t0+1.98: continue
                    up=(fell is None or fell>t0+1) and end>=t0+1; mine=[q for q in thrown if t0-.01<=q[0]<over+.02 and q[2]==p['side']]
                    R[(pushes,wave,name,j,arm)]=(down,side*(n[at(X,c,t0+1)]-n[at(X,c,t0)]) if up else np.nan,quickest(X,c,t0,side,fell),mine[0][1] if mine else 'none',stance,button)
            # the other Snap by a press that has thrown from the line, off it: how long after the stick went past a half, and what came of it
            if (name,'always') not in D: continue
            r,X,c=D[(name,'always')]; n=nose(X,c); t=X[:,c['t']]; snap=X[:,c['snap']]; stick=-X[:,c['stick']]; line=-9; other=D.get((name,'throw'))
            for when,kind,_,i in begins(r.get('move',[])):
                if kind=='line': line=when; continue
                k=at(X,c,when); j=h=k; side=r['move'][i][SIDE]
                while j>0 and snap[j]>.05: j-=1
                while h>0 and stick[h-1]*side>=.5: h-=1
                if line<=t[j] or abs((n[k]+180)%360-180)<=30: continue
                f=r['fell']; g=other[0]['fell'] if other else None
                late.append((t[k]-t[h]>.051,f is not None and f<when+2,other is not None and (g is None or g>when),g is not None and when<g<when+2,t[k]-t[h]))
    def table(title,key):
        G=collections.defaultdict(lambda:collections.defaultdict(list))
        for k,v in R.items():
            if v[5]!='alone': G[key(k,v)][k[4]].append(v)
        print(title)
        for g in sorted(G,key=str):
            print('  ',*(g if isinstance(g,tuple) else (g,)),'|',' | '.join(f"{a} {sum(x[0] for x in G[g][a])} of {len(G[g][a])} down, nose {np.nanmean([x[1] for x in G[g][a]]):.0f}, quickest {np.nanmedian([x[2] for x in G[g][a]]):.0f}" for a in ('always','throw') if G[g][a]))
    table('by wave',lambda k,v:k[1]); table('by stance',lambda k,v:v[4]); table('by wave and stance',lambda k,v:(k[1],v[4])); table('by wave, stance and button',lambda k,v:(k[1],v[4],v[5]))
    table('by what `always` threw in the push',lambda k,v:(R.get(k[:4]+('always',)) or (0,0,0,'down before'))[3])
    pairs=[(v,R[k[:4]+('throw',)]) for k,v in R.items() if k[4]=='always' and v[5]!='alone' and k[:4]+('throw',) in R]
    print('the same push in both games:',len(pairs),'| down only with always',sum(a[0] and not b[0] for a,b in pairs),', only with throw',sum(b[0] and not a[0] for a,b in pairs))
    for what,w in (('with the push',False),('more than 0.05 s later',True)):
        x=[q for q in late if q[0]==w]
        if x: print('off the line by a press that had thrown,',what+':',len(x),', down within 2 s',sum(q[1] for q in x),'| throw at those moments: still up',sum(q[2] for q in x),', down within 2 s',sum(q[3] for q in x),f'| after the stick, middle and latest {np.median([q[4] for q in x]):.2f} {max(q[4] for q in x):.2f} s')

if __name__=='__main__':
    what,rest=sys.argv[1],sys.argv[2:]
    log(rest[0]) if what=='log' else count([rest[i:i+3] for i in range(0,len(rest),3)])
