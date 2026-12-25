"""later15.py <folder> [check]: the new rise with the stick later than a second (REGISTRATION.md of one-rise, 25 December, 12:02 UTC). Written before the first of these rides.
<folder> holds <B|M><sea>.jsonl of `turn.ts`: L2 alone (l2), the pump with R2 from 0.3 s (p3i), the slow pump, R2 over 0.2 s from 0.6 s (p6r); the stick at 1.0 (control), 1.1 to 1.6 and 2.0 s; today and +path.
`check` = the folder of the nine-sea count: the control rides have to be the same there in every number."""
import json,os,sys
from math import comb
D=sys.argv[1].rstrip('/')+'/'; CHECK=sys.argv[2].rstrip('/')+'/' if len(sys.argv)>2 else None
WAYS={'l2':'L2 alone','p3i':'pump, R2 from 0.3 s','p6r':'slow pump, R2 from 0.6 s'}
HANDS=[(w,t,near) for w in WAYS for t,near in((1.2,('1.1','1.2','1.3')),(1.5,('1.4','1.5','1.6')))]; ALL=('1','1.1','1.2','1.3','1.4','1.5','1.6','2')
def read(path,only=None):
    E={};P={};cols=None;whole=False
    for l in open(path):
        if not l.endswith('\n'): continue
        h=l[:60].replace(' ','')
        if '"kind":"control"' in h: cols=json.loads(l)['cols']
        elif '"kind":"done"' in h: whole=True
        elif '"kind":"end"' in h or '"kind":"p"' in h:
            d=json.loads(l)
            if d.get('start',0) or (only and d['style'] not in only): continue
            if d['kind']=='p': P.setdefault((d['wave'],d['style']),[]).append(d['p'])
            elif d['stand'] is not None: E[d['wave'],d['style']]=d
    return E,P,cols,whole
E={};P={};C=None;seas=[]
for z in 'BM':
    for n in range(1,10):
        f=f'{D}{z}{n}.jsonl'
        if not os.path.exists(f): continue
        e,p,c,whole=read(f)
        if not whole: print('NOT WHOLE, left out:',z,n); continue
        assert C in(None,c); C=c; seas.append(f'{z}{n}')
        for (w,s),d in e.items(): E[z,n,w,s]=d
        for (w,s),q in p.items(): P[z,n,w,s]=q
I={c:i for i,c in enumerate(C)}
def life(k):
    d=E[k]; x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; return min(x) if x else 99
L={k:life(k) for k in E}; new=lambda k:(*k[:3],k[3]+'+path')
def turn(k):
    """the nose 45 degrees round from where it stood when the stick went over, and the surfer still up half a second later (when15.py's own rule)"""
    stick=float(k[3].replace('+path','').split('-')[1]); v=[(p[0],p[I['nose']]) for p in P.get(k,[]) if p[0]>=stick-.03 and p[I['nose']] is not None]
    for t,n in v:
        if n-v[0][1]>=45: return L[k]>t+.5
    return False
def chance(a,b): n=a+b; return min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1
def count(size,names,by=lambda k:5.0):
    K=[k for k in L if k[0]==size and k[3] in names and new(k) in L]; W={}
    a=sum(L[k]<by(k) for k in K); b=sum(L[new(k)]<by(k) for k in K); s=sum(L[k]<by(k)<=L[new(k)] for k in K); l=sum(L[new(k)]<by(k)<=L[k] for k in K)
    for k in K: W[k[:3]]=W.get(k[:3],0)+(L[new(k)]<by(k))-(L[k]<by(k))
    return K,a,b,s,l,sum(v<0 for v in W.values()),sum(v>0 for v in W.values())
def row(title,size,names):
    K,a,b,s,l,f,m=count(size,names)
    if not K: return
    c=[min(L[k],6) for k in K]; d=[min(L[new(k)],6) for k in K]; so=sum(y<=x-.25 for x,y in zip(c,d)); la=sum(y>=x+.25 for x,y in zip(c,d))
    _,a4,b4,*_=count(size,names,lambda k:float(k[3].split('-')[1])+4)
    print(f"  {title:44s}{a:4d} -> {b:4d} of {len(K):3d} ({(b-a)*100/len(K):+5.1f} in 100; saved {s}, lost {l}; waves {f} fewer, {m} more, chance {chance(f,m):.2f}) | turns {sum(turn(k) for k in K):3d} -> {sum(turn(new(k)) for k in K):3d} | down 4 s after the stick {a4:3d} -> {b4:3d} | sooner {so}, later {la}")
print('whole:',' '.join(seas),'| waves',{z:len({k[1:3] for k in L if k[0]==z}) for z in 'BM'})
for z,name in(('B','BIG'),('M','MEDIUM')):
    if not any(k[0]==z for k in L): continue
    print(f'\n{name}, down by 5 s, today -> new')
    for w,t,near in HANDS: row(f'{WAYS[w]}, stick {t} s (three rides)',z,{f'{w}-{x}' for x in near})
    six={f'{w}-{x}' for w,_,near in HANDS for x in near}; row('ALL SIX HANDS, three rides each',z,six); row('all six hands, on time only',z,{f'{w}-{t}' for w,t,_ in HANDS})
    if z=='B':
        K,a,b,*_=count(z,six); print(f"  THE LINE: {b-a:+d} of {len(K)}, {(b-a)*100/len(K):+.1f} in 100 -> {'CROSSED: it costs rides on Big when they turn late' if (b-a)*100>4*len(K) else 'not crossed'}{'' if len(K)==648 else '   (not all nine seas yet: no verdict)'}")
    print('  by the stick, each way:')
    for w in WAYS:
        for t in ALL: row(f'{WAYS[w]}, {t} s',z,{f'{w}-{t}'})
if CHECK:
    bad=n=0
    for z,s in {(k[0],k[1]) for k in L}:
        only={'straight'}|{f'{w}-1{x}' for w in WAYS for x in('','+path')}
        e,p,c,_=read(f'{CHECK}{z}{s}n.jsonl',only)
        for (w,st),q in p.items():
            mine=P.get((z,s,w,st)); n+=1
            if mine is None or mine[:len(q)]!=q[:len(mine)] or abs(min(life((z,s,w,st)),5.05)-min(min([v for v in((e[w,st]['fell']-e[w,st]['stand']) if e[w,st]['fell'] is not None else None,e[w,st]['lost']) if v is not None] or [99]),5.05))>1e-6: bad+=1; print('   differs:',z,s,w,st)
    print(f'\nCONTROL: {n} rides that are in the nine-sea count too, {bad} differ')
