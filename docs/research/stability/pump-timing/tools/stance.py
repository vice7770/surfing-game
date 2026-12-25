"""stance.py: the first turn with L2 alone, R2 alone and the pump (L2 with R2 pulsed), from stored rides, the owner's start, with the turn, the speed and the feet. Folders: new15 and later hold the final form of the new rise on seas 1 to 9 of each size
(447e33803, before the new foam); R2 alone, which the rise doesn't touch, comes from out and m1; next11 is the new game itself (02d670c8e), seas 1 to 3. The rides are not in the repo (0.4 GB); fromrepo.py makes the counts of falls from what is."""
import json,glob,sys
from math import comb
from statistics import median
sign=lambda a,b: min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
def load(folders,build,only=None,R=None):
    R={} if R is None else R; clash=0; missed=0
    for folder in folders:
        for f in sorted(glob.glob(folder+'/*.jsonl')):
            z=None; P={}; Q={}
            for l in open(f):
                d=json.loads(l); k=d['kind']
                if k=='control':
                    if d.get('build')!=build: break
                    z,s,col=d['swell'],d['seed'],{c:i for i,c in enumerate(d['cols'])}; own=d['starts'].index(d['game']) if d['game'] in d['starts'] else None
                    if own is None: z=None; break
                elif z is None: break
                elif k in('p','end') and (d.get('start',0)!=own or (only and not only(d['style']))): continue
                elif k=='p': P.setdefault((d['wave'],d['style']),[]).append(d['p']); Q.setdefault((d['wave'],d['style']),[]).append(d.get('r2'))
                elif k=='end' and d['stand'] is not None:
                    key=(z,s,d['wave'],d['style']); t=[x for x in (None if d['fell'] is None else d['fell']-d['stand'], d['lost']) if x is not None]; e=min(t) if t else 99
                    if key in R:
                        if (min(e,5)-min(R[key]['end'],5))**2>1e-4: clash+=1
                        continue
                    R[key]=dict(end=e,p=P.get((d['wave'],d['style']),[]),r2=Q.get((d['wave'],d['style']),[]),I=col,from_=folder)
    return R,clash
def read(r,s):
    I=r['I']; p=[q for q in r['p'] if q[0]<=r['end']+1e-9]; at=lambda t: next((q for q in p if abs(q[0]-t)<=.026),None); a=at(s); o={'down':r['end']<5}
    n0=a[I['nose']] if a else None; o['turn']=any(q[I['nose']] is not None and n0 is not None and q[I['nose']]-n0>=45 and r['end']>q[0]+.5 for q in p if q[0]>=s)
    b=at(s+1); o['nose']=b[I['nose']]-n0 if a and b and b[I['nose']] is not None else None
    c=at(s+2); o['v']=c[I['v']] if c else None; o['u']=c[I['throughWater']] if c else None; o['ahead']=c[I['ahead']] if c else None
    L=[q[I['load']] for q in p if s<=q[0]<=s+1 and q[I['load']] is not None]; o['light']=min(L) if L else None
    M=[q[I['reserve']] for q in p if s<=q[0]<=s+2 and q[I['reserve']] is not None]; o['bar']=min(M) if M else None
    return o
def table(R,name,sets):
    print('\n##',name)
    for z in('big','medium'):
        for sticks,kinds in sets:
            W=sorted({k[:3] for k in R if k[0]==z}); H={kind:[(h.format(s),s) for s in sticks for h in hs] for kind,hs in kinds}
            W=[w for w in W if all(w+(h,) in R for v in H.values() for h,_ in v)]
            if not W: print(z,sticks,'no wave has all of them'); continue
            print(f'-- {z}, stick at {", ".join(sticks)} s after the stand, {len(W)} waves'); share={}
            for kind,v in H.items():
                X={w:[read(R[w+(h,)],float(s)) for h,s in v] for w in W}; share[kind]=[sum(o['down'] for o in X[w])/len(v) for w in W]; n=len(W)*len(v)
                mid=lambda key: (lambda q: f'{median(q):6.2f} ({len(q)})' if q else '   -')([sum(y)/len(y) for w in W for y in [[o[key] for o in X[w] if o[key] is not None]] if y])
                print(f"   {kind:22s} down by 5 s {sum(o['down'] for w in W for o in X[w]):4d} of {n:4d} ({100*sum(share[kind])/len(W):3.0f} %) | turn finished {100*sum(o['turn'] for w in W for o in X[w])/n:3.0f} % | nose after 1 s {mid('nose')} | 2 s after the stick: ground {mid('v')}, water {mid('u')}, ahead of the crest {mid('ahead')} | lightest feet {mid('light')} | lowest bar {mid('bar')}")
            ks=list(H)
            for a in ks[:1]:
                for b in ks[1:]:
                    d=[x-y for x,y in zip(share[a],share[b])]; lo=sum(x<-1e-9 for x in d); hi=sum(x>1e-9 for x in d); print(f'      {a} against {b}: fewer down on {lo} waves, more on {hi}, chance {sign(lo,hi):.5f}')
PUMPS=['p2i-{}+path','p3i-{}+path','p6i-{}+path','p2r-{}+path','p3r-{}+path','p6r-{}+path']
if __name__=='__main__':
    R,c=load(('new15','later'),'447e33803'); R,c2=load(('out','m1'),'447e33803',only=lambda h: h.startswith('r2-'),R=R)
    print(len(R),'rides, the final form of the rise; stored twice with another end before 5 s:',c,c2)
    import collections
    q=collections.defaultdict(lambda:[0,0])
    for k,r in R.items():
        if r['p'] and r['r2'] and r['r2'][0] is not None: v=q[k[3].split('-')[0]]; v[0]+=sum(x>0 for x in r['r2']); v[1]+=len(r['r2'])
    print('R2 down in the rows, by hand:',{k:f'{100*a/b:.0f} % of {b}' for k,(a,b) in q.items()})
    three=lambda: (('L2 alone',['l2-{}+path']),('R2 alone',['r2-{}']),('the six pumps',PUMPS))
    table(R,'nine seas of each size, the final form',[(('0.2',),three()),(('1',),three()),(('0.5',),three()[:2]),(('1.1','1.2','1.3','1.4','1.5','1.6'),(('L2 alone',['l2-{}+path']),('two pumps',['p3i-{}+path','p6r-{}+path']))),(('2',),(('L2 alone',['l2-{}+path']),('two pumps',['p3i-{}+path','p6r-{}+path'])))])
    print('\nstick by stick, Big, down by 5 s of 36: L2 alone, p3i, p6r'); W=sorted({k[:3] for k in R if k[0]=='big' and k[3]=='l2-1.3+path'})
    for s in('1','1.1','1.2','1.3','1.4','1.5','1.6','2'): print('  ',s,*[sum(R[w+(h.format(s),)]['end']<5 for w in W) for h in('l2-{}+path','p3i-{}+path','p6r-{}+path')],'of',len(W))
    R,c=load(('next11',),'02d670c8e'); print('\n',len(R),'rides of the new game')
    table(R,"the new game's six seas",[(('0.2',),three()),(('1',),three()),(('0.2','0.5','1'),(('L2 alone',['l2-{}+path']),('R2 alone',['r2-{}'])))])
