#!/usr/bin/env python3
"""pulse.py <B10.jsonl ... B18.jsonl>: the lines of REGISTRATION.md, does the first turn hold better while R2 is let go? Written before the first ride; changed at 16:00 UTC, 25 December, still before it: the hands with the new rise decide.
A file is one sea of `turn.ts` (`claude/stand-depth`), named by size and sea. Hands: <beat><stick>-<phase>, `+path` with the new rise, which the owner's next game has. Without it: the rise before, told only. Phase: g0.1 = the stick 0.1 s after R2 is let go,
d0.1 = 0.1 s after it is pressed again, u0.1 = 0.1 s before it is let go, on = held all the way, off = let go 0.1 s before the stick and left off."""
import json,re,sys
from math import comb
from statistics import median
STICKS=('1.3','1.5','1.7')
FREE={'a':('g0.1','g0.2'),'b':('g0.1','g0.25','g0.4')}; HELD={'a':('d0.1','d0.3','u0.5','u0.3','u0.1'),'b':('d0.1','d0.2','d0.3')}
OLD=(('g0.1','g0.2'),('d0.1','u0.3','u0.1')); SLOW=OLD
E={};P={};R2={};I=None;SEAS=[]
for f in sys.argv[1:]:
    m=re.search(r'([MB])(\d+)[a-z]*\.jsonl$',f); sea=(m[1],int(m[2])); done=False
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control':
            I={c:i for i,c in enumerate(d['cols'])}; assert d['swell']=={'M':'medium','B':'big'}[sea[0]] and d['seed']==sea[1],f
        elif d['kind']=='done': done=True
        elif d['kind']=='end' and d['stand'] is not None: E[sea+(d['wave'],d['style'])]=d
        elif d['kind']=='p': k=sea+(d['wave'],d['style']); P.setdefault(k,[]).append(d['p']); R2.setdefault(k,[]).append(d.get('r2'))
    assert done,f'{f} is not whole'
    SEAS.append(f'{m[1]}{m[2]}')
def life(d): x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; return min(x) if x else 99
L={k:life(d) for k,d in E.items()}
stick=lambda k: float(re.match(r'[abc]([\d.]+)-',k[3])[1])
def down(k): return L[k]<stick(k)+4
def at(k,t): return next((p for p in P.get(k,[]) if abs(p[0]-t)<=.026),None) if L[k]>t else None
def turned(k):
    v=[(p[0],p[I['nose']]) for p in P.get(k,[]) if p[0]>=stick(k)-.03 and p[I['nose']] is not None]
    for t,n in v:
        if n-v[0][1]>=45: return L[k]>t+.5
    return False
def sharp(k):
    a,b=at(k,stick(k)),at(k,stick(k)+1); return None if a is None or b is None or a[I['nose']] is None or b[I['nose']] is None else b[I['nose']]-a[I['nose']]
def chance(a,b): n=a+b; return min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1
mean=lambda v: sum(v)/len(v) if v else None
def sides(w,beats,sticks,what=down,new=True,split=None):
    """the share of one wave on each side, let go and held: every hand the same inside a beat, every beat the same"""
    out=[]
    for i in(0,1):
        v=[mean([x for t in sticks for ph in (split or (FREE[b],HELD[b]))[i] for x in [what(w+(f'{b}{t}-{ph}'+('+path' if new else ''),))] if x is not None]) for b in beats]
        out.append(None if any(x is None for x in v) else mean(v))
    return out
def compare(W,*a,**k):
    v=[x for x in(sides(w,*a,**k) for w in W) if None not in x]; f,h=mean([x for x,_ in v]),mean([y for _,y in v])
    return f,h,sum(x<y-1e-9 for x,y in v),sum(x>y+1e-9 for x,y in v),len(v)
def main():
    W=sorted({k[:3] for k in E}); size='Big' if SEAS[0][0]=='B' else 'Medium'
    print(size,'seas',' '.join(s[1:] for s in SEAS),'|',len(W),'waves with a surfer up on the board')
    # was it ridden as ordered?
    bad=n=0
    for k in P:
        m=re.match(r'([ab])([\d.]+)-([gdu])',k[3])
        if not m or L[k]<float(m[2]): continue
        i=next((i for i,p in enumerate(P[k]) if p[0]>=float(m[2])-1e-9),None)
        if i is not None: n+=1; bad+=(R2[k][i]>0)!=(m[3]!='g')
    print(f'ORDERED: R2 at the stick is as named in {n-bad} of {n} rides\n')
    pc=lambda x: f'{100*x:5.1f}'
    f,h,less,more,n=compare(W,'ab',STICKS); one=h-f>=.10 and less>more and chance(less,more)<.05
    print(f"LINE 1. Down within 4 s of the stick, in 100: R2 let go {pc(f)}, held {pc(h)} ({100*(f-h):+.1f}); lower on {less} waves, higher on {more}, chance {chance(less,more):.4f}: {'HOLDS' if one else 'MISSED'}")
    two=True; print('LINE 2. The same, one beat or one stick alone')
    for name,beats,sticks in(('beat a','a',STICKS),('beat b','b',STICKS))+tuple((f'stick at {t} s','ab',(t,)) for t in STICKS):
        f,h,less,more,n=compare(W,beats,sticks); two&=f<h; print(f"   {name:15s} {pc(f)} against {pc(h)} ({100*(f-h):+5.1f}); lower on {less}, higher on {more}, chance {chance(less,more):.3f}{'' if f<h else '   MISS'}")
    print('   line 2:','HOLDS' if two else 'MISSED')
    f,h,less,more,n=compare(W,'ab',STICKS,what=turned); g=[x-y for x,y in(s for s in(sides(w,'ab',STICKS,what=sharp) for w in W) if None not in s)]; g=g or [float('nan')]; three=f>=h-.03 and median(g)>=-3
    print(f"LINE 3. Finished first turns, in 100: {pc(f)} against {pc(h)} ({100*(f-h):+.1f}; more on {more} waves, fewer on {less}); the nose one second after the stick, middle of {len(g)} waves: {median(g):+.1f} deg: {'HOLDS' if three else 'MISSED'}")
    if W[0]+('a1.3-g0.1',) in L:
        f,h,less,more,n=compare(W,'a',STICKS,new=False,split=OLD); F,H,l2,m2,_=compare(W,'a',STICKS,split=OLD)
        print(f"TOLD, NO LINE. The rise before, beat a: {pc(f)} against {pc(h)} ({100*(f-h):+.1f}); lower on {less}, higher on {more}, chance {chance(less,more):.3f}   (the new rise, the same hands: {pc(F)} against {pc(H)})")
    print('VERDICT:','no tip, closed' if not(one and two) else 'told with its price, no tip' if not three else 'a tip for '+size+', in the game with the new rise')
    print(f'\nTOLD. Down within 4 s of the stick, of {len(W)}, by the moment of the beat')
    order=lambda b: [x for x in('g0.1','g0.2','g0.25','g0.4','d0.1','d0.2','d0.3','u0.5','u0.3','u0.1','on','off') if W[0]+(f'{b}1.3-{x}+path',) in L]
    for b,name in(('a+path','a, 1.0 on 0.3 off'),('b+path','b, 0.5 on 0.5 off'),('c+path','c, as a, over 0.2 s'),('a','a, the rise before')):
        q='+path' if '+' in b else ''; c=b[0]
        for t in STICKS:
            v=[(x,[w+(f'{c}{t}-{x}{q}',) for w in W]) for x in order(c) if W[0]+(f'{c}{t}-{x}{q}',) in L]
            if v: print(f'   {name:20s} {t} s: '+'  '.join(f'{x} {sum(down(k) for k in K):2d}' for x,K in v))
    if W[0]+('c1.3-g0.1+path',) in L:
        f,h,less,more,n=compare(W,'c',STICKS,split=SLOW); print(f'   pressed and let go over 0.2 s: {pc(f)} against {pc(h)}; lower on {less}, higher on {more}, chance {chance(less,more):.3f}')
    for what,name in((lambda k: (lambda p: None if p is None else p[I['throughWater']])(at(k,stick(k)+2)),'speed through the water 2 s after the stick, m/s'),
                     (lambda k: min((p[I['reserve']] for p in P[k] if stick(k)<=p[0]<=stick(k)+2 and p[0]<=L[k] and p[I['reserve']] is not None),default=None),'lowest balance bar in the 2 s after the stick'),
                     (lambda k: min((p[I['load']] for p in P[k] if stick(k)<=p[0]<=stick(k)+1 and p[0]<=L[k] and p[I['load']] is not None),default=None),'least weight on the feet in the second after the stick')):
        v=[s for s in(sides(w,'ab',STICKS,what=what) for w in W) if None not in s]; print(f'   {name}: middle wave '+(f'{median(x for x,_ in v):.2f} let go, {median(y for _,y in v):.2f} held' if v else 'none has both sides'))
if __name__=='__main__': main()
