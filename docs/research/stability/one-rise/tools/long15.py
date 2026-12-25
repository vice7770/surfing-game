"""long15.py <file>…: line 7 (REGISTRATION.md, 25 December): L2 held on for ten seconds, today's build beside the rise that stays until the stance changes.
Hands a straight on, b trimmed forward, c a turn at 3 s, d R2 on top from 5 s; one ride per hand and wave, all nine seas (the change before its first ride)."""
import json,sys,os,statistics as S
from math import comb
HANDS={'a':'straight on','b':'trimmed forward','c':'a turn at 3 s','d':'R2 on top from 5 s'}; COPY=('',); FOUR=('M8','M2','B2','B9')
C={}; E={}; P={}; Q={}
for f in sys.argv[1:]:
    sea=os.path.basename(f).split('.')[0].split('-')[-1]; ended=False
    for l in open(f):
        if not l.endswith('\n'): continue
        d=json.loads(l); k=d['kind']
        if k=='control': C[sea]=d
        elif k=='done': ended=True
        elif k=='end' and d['stand'] is not None: E[sea,d['wave'],d['style']]=d
        elif k=='p': P.setdefault((sea,d['wave'],d['style']),{})[round(d['p'][0]*20)]=d['p']
        elif k=='q': Q.setdefault((sea,d['wave'],d['style']),{})[round(d['q'][0]*20)]=d['q']
    print(f'{sea}: {"whole" if ended else "NOT FINISHED"}, {len({w for s,w,_ in E if s==sea})} waves')
cols=next(iter(C.values()))['cols']; I={n:i for i,n in enumerate(cols)}
W=sorted({(s,w) for s,w,_ in E})
def out(d):
    x=[v for v in ((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; return min(x) if x else 99
def down(d,x): return out(d)<x
def pair(k,h,c):
    a,b=E.get((*k,h+c)),E.get((*k,h+c+'+path')); return (a,b) if a and b else None
def sign(s,l):
    n=s+l; return min(1,2*sum(comb(n,i) for i in range(min(s,l)+1))/2**n) if n else 1
med=lambda v:S.median(v) if v else float('nan')
sizes=[('all',lambda k:True),('Medium',lambda k:k[0][0]=='M'),('Big',lambda k:k[0][0]=='B'),('the four',lambda k:k[0] in FOUR)]
print('\nDOWN BY 10 s (fallen or behind the wave), today -> new, of the waves; saved/lost; and by 5 s')
bad=[]
for h,name in HANDS.items():
    for size,own in sizes:
        X=[p for k in W if own(k) and (p:=pair(k,h,''))]
        a=[down(x,10) for x,_ in X]; b=[down(y,10) for _,y in X]; s_=sum(x and not y for x,y in zip(a,b)); l_=sum(y and not x for x,y in zip(a,b))
        a5=sum(down(x,5) for x,_ in X); b5=sum(down(y,5) for _,y in X)
        print(f'  {h} {name:19s} {size:8s} {sum(a)} -> {sum(b)} of {len(X)} ({s_}/{l_}, chance {sign(s_,l_):.2f}; by 5 s {a5} -> {b5})')
        if size=='all' and h!='d' and sum(b)-sum(a)>4: bad.append(f'falls {h}: {sum(a)} -> {sum(b)} of {len(X)}, near-copies of its lost rides decide')
        if size=='all': print('      lost:',' '.join(f'{k[0]}w{k[1]}@{out(pair(k,h,"")[1]):.1f}' for k in W if pair(k,h,'') and down(pair(k,h,'')[1],10) and not down(pair(k,h,'')[0],10)) or '-')
print('\nWHEN THEY GO DOWN (registered 25 December, 09:3x UTC, before 16 of the 18 runs): pairs that both go down by 10 s, new less today; sooner and later by 0.25 s or more; by wave, hands a, b, c together')
for size,own in sizes[:3]:
    w={}; tot=[]
    for h in 'abc':
        D=[(k,out(p[1])-out(p[0])) for k in W if own(k) and (p:=pair(k,h,'')) and down(p[0],10) and down(p[1],10)]; tot+=[d for _,d in D]
        for k,d in D: w[k]=w.get(k,0)+(d<=-0.25)-(d>=0.25)
        print(f'  {h} {HANDS[h]:19s} {size:8s} {len(D)} pairs, middle {med([d for _,d in D]):+.2f} s, sooner {sum(d<=-0.25 for _,d in D)}, later {sum(d>=0.25 for _,d in D)}')
    so=sum(v>0 for v in w.values()); la=sum(v<0 for v in w.values()); print(f'    together {size}: middle {med(tot):+.2f} s, sooner on {so} waves, later on {la} of {len(w)}, chance {sign(so,la):.3f}')
print('\nSPEED, pairs with both still up: today, new (medians), median difference in % of today')
left={10:[],5:[]}
for h,name in HANDS.items():
    line=[]
    for t in(5,10):
        X=[]
        for k in W:
            for c in COPY:
                p=pair(k,h,c)
                if not p or down(p[0],t) or down(p[1],t): continue
                g=[next((P.get((*k,h+c+e),{}).get(n) for n in(t*20,t*20-1,t*20+1) if P.get((*k,h+c+e),{}).get(n)),None) for e in('','+path')]
                if all(g): X.append((g[0][I['v']],g[1][I['v']]))
        d=med([b-a for a,b in X])/med([a for a,_ in X])*100 if X else float('nan')
        line.append(f'{t} s: {len(X)} pairs, {med([a for a,_ in X]):.2f} -> {med([b for _,b in X]):.2f} m/s, {d:+.1f} %')
        if h!='d':
            left[t]+=X
            if abs(d)>3 and len(X)>=40: bad.append(f'speed {h} at {t} s: {d:+.1f} %')
    print(f'  {h} {name:19s} '+' | '.join(line))
for t in(5,10):
    X=left[t]; d=med([b-a for a,b in X])/med([a for a,_ in X])*100 if X else float('nan'); print(f'  a, b, c together at {t} s: {len(X)} pairs, {d:+.1f} %')
    if abs(d)>3: bad.append(f'speed of all three at {t} s: {d:+.1f} %')
print('\nTHE TURN OF c: nose from 1 to 2 s after the stick, new less today, middle pair; and 45 degrees round with the surfer still up')
D=[]; done=[[0,0],[0,0]]; n=[0,0]
for k in W:
    for c in COPY:
        p=pair(k,'c',c)
        if not p: continue
        r=[P.get((*k,'c'+c+e),{}) for e in('','+path')]; both=[i for i in range(80,101) if i in r[0] and i in r[1]]
        if len(both)>=15 and not down(p[0],5) and not down(p[1],5): D.append(S.mean(r[1][i][I['nose']]-r[0][i][I['nose']] for i in both))
        for j,e in enumerate(('','+path')):
            ok=any(r[j][i][I['nose']]>=45 for i in r[j] if i>=60 and i/20<out(p[j])); done[0][j]+=ok; done[1][j]+=ok and c==''
        n[0]+=1; n[1]+=c==''
print(f'  {len(D)} pairs: {med(D):+.2f} degrees (quartiles {S.quantiles(D,n=4) if len(D)>3 else D}); finished {done[1][0]} -> {done[1][1]} of {n[1]}')
if D and abs(med(D))>1: bad.append(f'turn: {med(D):+.2f} degrees')
if done[1][0]-done[1][1]>4: bad.append(f'finished turns {done[1][0]} -> {done[1][1]}')
print('\nTOLD')
for h,name in HANDS.items():
    R=[[],[]]; red=[0,0]; hard=[0,0]; after=[0,0]; whites=[0,0]; inwhite=[0,0]; late=[0,0]; n3=0; high=[[],[]]
    for k in W:
        for c in COPY:
            p=pair(k,h,c)
            if not p: continue
            both5=not down(p[0],5) and not down(p[1],5); up3=not down(p[0],3) and not down(p[1],3); n3+=up3
            for j,e in enumerate(('','+path')):
                rows=P.get((*k,h+c+e),{}); o=out(p[j]); v=[rows[i][I['reserve']] for i in rows if i>=24 and i/20<=min(10,o-0.3) and rows[i][I['reserve']] is not None]
                if v and both5: R[j].append(min(v))
                red[j]+=bool(v) and min(v)<0.3
                # a landing: under 0.3 of the weight on the feet, then over 1.5 within half a second
                L=[]; last=None
                for i in sorted(rows):
                    g=rows[i][I['load']]
                    if g is None or i<24: continue
                    if g<0.3: last=i
                    elif g>1.5 and last is not None and i-last<=10: L.append(i/20); last=None
                hard[j]+=len(L); after[j]+=any(0<=o-x<=1 for x in L)
                w=p[j]['white']; whites[j]+=w is not None and w<10; inwhite[j]+=w is not None and w<o<10
                if up3: late[j]+=down(p[j],10)
                top=max((q[2] for q in Q.get((*k,h+c),{}).values() if q[2] is not None),default=None); high[j]+=[(q[2]+q[4]-top+0.195)*100 for i,q in Q.get((*k,h+c+e),{}).items() if top and i>=30 and i/20<o-0.3 and q[2] is not None and q[4] is not None and h!='d']
    qq=lambda v:'/'.join(f'{x:.2f}' for x in S.quantiles(v,n=4)) if len(v)>3 else str(v)
    far=lambda v:f'{S.quantiles(v,n=20)[0]:+.1f} to {S.quantiles(v,n=20)[-1]:+.1f}' if len(v)>40 else '-'
    print(f'  {h} {name:19s} lowest reserve 1.2 to 10 s (quartiles, pairs both up at 5 s, {len(R[0])}): {qq(R[0])} -> {qq(R[1])}; rides under 0.3: {red[0]} -> {red[1]}; landings {hard[0]} -> {hard[1]}, down within 1 s of one {after[0]} -> {after[1]}; white water {whites[0]} -> {whites[1]}, down after it {inwhite[0]} -> {inwhite[1]}; of {n3} both up at 3 s, down by 10 s {late[0]} -> {late[1]}; body over the height held, cm, 5 to 95 %: {far(high[0])} -> {far(high[1])}')
print('\nLINE 7:','HOLDS' if not bad else 'FAILS: '+'; '.join(bad))
