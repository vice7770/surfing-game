"""rows15.py: `?standRise=path` against today on the seas, by the lines of REGISTRATION.md (3 to 7), written before the first ride.
  python3 -I rows15.py <folder>[,<folder>] [seas, e.g. 4-6]      the folder holds <M|B><sea>n.jsonl of `turn.ts` (owner's start, one surfer a wave)"""
import json,os,sys,collections,statistics as st
from math import comb
DIRS=[d.rstrip('/')+'/' for d in sys.argv[1].split(',')]; SEAS={n for r in (sys.argv[2] if len(sys.argv)>2 else '1-9').split(',') for n in range(int(r.split('-')[0]),int(r.split('-')[-1])+1)}
E={}; P=collections.defaultdict(list); runs=[]
for D,f in [(D,f) for D in DIRS for f in sorted(os.listdir(D))]:
    if not f.endswith('.jsonl') or f[0] not in 'MB' or not f[1].isdigit() or int(f[1]) not in SEAS: continue
    done=False; runs.append(f[:-6]+(' (toward)' if D.endswith('t/') else ''))
    for l in open(D+f):
        if not l.endswith('\n'): continue
        d=json.loads(l)
        if d['kind']=='done': done=True
        elif d['kind']=='control': C={n:i for i,n in enumerate(d['cols'])}
        elif d.get('start')==0 and d['kind']=='end': E[f[:3],d['wave'],d['style']]=d
        elif d.get('start')==0 and d['kind']=='p' and not (D!=DIRS[0] and d['style']=='straight'):
            Q=P[f[:3],d['wave'],d['style']]
            if not Q or d['p'][0]>Q[-1][0]: Q.append(d['p'])   # a surfer listed twice is read once
    if not done: print('NOT FINISHED:',f)
life=lambda d:min(d['fell']-d['stand'] if d['fell'] is not None else 99,d['lost'] if d['lost'] is not None else 99)
waves=sorted({k[:2] for k,d in E.items() if d['stand'] is not None})
def pairs(row):
    """(wave, today, path) of the surfers of a row who stood up"""
    return [(w,E[w+(row,)],E[w+(row+'+path',)]) for w in waves if w+(row,) in E and w+(row+'+path',) in E and E[w+(row,)]['stand'] is not None]
def at(k,t,name):
    v=[p[C[name]] for p in P[k] if abs(p[0]-t)<.026]; return v[0] if v else None
def sign(lost,saved):
    """one-sided: how often chance loses so many or more of the rides that change"""
    n=lost+saved; return sum(comb(n,x) for x in range(lost,n+1))/2**n if n else 1.
def least(k,d):
    """the least weight on the feet from 0.2 to 1.2 s, up to a tenth of a second before a fall"""
    end=(d['fell']-d['stand']-.1) if d['fell'] is not None else 99
    if d['push'] and d['push'][1]<=end: return d['push'][0]
    v=[p[C['load']] for p in P[k] if .2<=p[0]<=min(1.2,end) and p[C['load']] is not None]; return min(v) if v else None
mid=lambda v:st.median(v) if v else float('nan')
TWELVE=[f'{n}-{a}' for n in('none','r2','l2') for a in('0.2','0.5','1','straight')]; PUMP=[f'p{p}{h}-{a}' for a in('0.2','1') for p in('2','3','6') for h in 'ir']
TOWARD=[[f'{n}-{a}t' for a in('0.2','0.5','1')] for n in('r2','l2')]+[[f'p3{h}-{a}t' for h in 'ir' for a in('0.2','1')]] # the stick held on toward the wave for 2 s (the addition of 17:07 UTC), in a folder of their own
TALL=.849 # the middle of the body over the deck as the surfer stands tall, m (`tall` in the rows)
print('runs',' '.join(runs),'| waves with a stand',len(waves))
print('\nLINE 1, nothing held: every row of today and of the switch the same')
for row in TWELVE[:4]:
    n=[w for w,a,b in pairs(row) if P[w+(row,)]!=P[w+(row+'+path',)] or any(a[k]!=b[k] for k in('fell','lost','far','top','push'))]; print(f'  {row:14s} {len(pairs(row))} pairs, different {len(n)} {n[:4]}')
ALL={}
def low(k):
    """when the body is first within 2 cm of the stance held then, and still is a tenth of a second later, s after the stand"""
    v=[(p[0],abs(p[C['tall']]-(TALL-p[C['depth']]))<=.02) for p in P[k] if p[C['depth']] and p[0]>=.05]
    return next((t for i,(t,ok) in enumerate(v) if ok and i+2<len(v) and v[i+1][1] and v[i+2][1]),None)
def noses(name,rows):
    """line 6 over several rows together"""
    for dt in(1,1.5,2):
        v=[x for r in rows for x in ALL.get((r,dt),[])]
        if v: q=st.quantiles(v,n=4) if len(v)>3 else [0,0,0]; print(f"  {name}, {dt} s after the stick: {len(v)} pairs, the nose {mid(v):+.1f} degrees in the middle (a quarter under {q[0]:+.1f}, a quarter over {q[2]:+.1f}), less far in {sum(x<0 for x in v)}")
def table(rows):
    tot=collections.Counter()
    for row in rows:
        T=pairs(row); q=[(w,life(a),life(b)) for w,a,b in T]; c={x:(sum(a<x for _,a,_ in q),sum(b<x for _,_,b in q)) for x in(1,2.5,5)}
        lost=[w for w,a,b in q if b<5<=a]; saved=[w for w,a,b in q if a<5<=b]; stick=None if row.endswith('straight') else float(row.split('-')[1].rstrip('t')); nose=''
        if stick:
            for dt in(1,1.5,2):
                v=[at(w+(row+'+path',),stick+dt,'nose')-at(w+(row,),stick+dt,'nose') for w,a,b in T if min(life(a),life(b))>stick+dt+.03 and at(w+(row,),stick+dt,'nose') is not None and at(w+(row+'+path',),stick+dt,'nose') is not None]
                nose+=f" {mid(v):+.1f} ({len(v)}, {sum(x<0 for x in v)} less)"; ALL[row,dt]=v
        way=[at(w+(row+'+path',),2.5,'travel')-at(w+(row,),2.5,'travel') for w,a,b in T if min(life(a),life(b))>2.53 and at(w+(row,),2.5,'travel') is not None and at(w+(row+'+path',),2.5,'travel') is not None]
        v=[mid([at(w+(row+'+path',),t,'v')-at(w+(row,),t,'v') for w,a,b in T if min(life(a),life(b))>t+.03 and at(w+(row,),t,'v') is not None and at(w+(row+'+path',),t,'v') is not None]) for t in(2,4)]
        flag=f"  <-- {len(lost)-len(saved)} more down, chance {sign(len(lost),len(saved)):.2f}" if len(lost)-len(saved)>=2 else ''
        print(f"  {row:12s} of {len(T):2d} | down by 1 s {c[1][0]:2d} -> {c[1][1]:2d}, 2.5 s {c[2.5][0]:2d} -> {c[2.5][1]:2d}, 5 s {c[5][0]:2d} -> {c[5][1]:2d} (saved {len(saved)}, lost {len(lost)}) | nose 1, 1.5, 2 s after the stick{nose or ' -'} | way at 2.5 s {mid(way):+.1f} | speed at 2, 4 s {v[0]:+.2f} {v[1]:+.2f}{flag}")
        if len(lost)-len(saved)>=2: print('      lost:',' '.join(f'{a}w{b}' for a,b in lost))
        for x in(1,2.5,5): tot[x,'a']+=c[x][0]; tot[x,'b']+=c[x][1]
        tot['lost']+=len(lost); tot['saved']+=len(saved); tot['n']+=len(T)
    print(f"  TOGETHER of {tot['n']}: down by 1 s {tot[1,'a']} -> {tot[1,'b']}, 2.5 s {tot[2.5,'a']} -> {tot[2.5,'b']}, 5 s {tot[5,'a']} -> {tot[5,'b']} (saved {tot['saved']}, lost {tot['lost']}): {'HOLDS' if tot[5,'b']<=tot[5,'a'] else 'FAILS'}")
if any(k[2]==TWELVE[4] for k in E):
  print('\nLINE 3, R2 from 0.2 s'); table(TWELVE[4:8]); print('LINE 3, L2 at the stand (first row: at most 15 of 57 down by 2.5 s)'); table(TWELVE[8:])
for name,rows in zip(('R2 from 0.2 s','L2 at the stand','the pump'),TOWARD):
    if any(k[2]==rows[0] for k in E): print(f'HELD ON TOWARD THE WAVE FOR 2 s, {name}'); table(rows)
if any(k[2]==PUMP[0] for k in E): print('LINE 4, the pump, stick at 0.2 s'); table(PUMP[:6]); print('LINE 4, the pump, stick at 1 s'); table(PUMP[6:])
print('\nLINE 6, together'); KINDS={'along the wave':(TWELVE[4:7],TWELVE[8:11],PUMP),'on toward the wave':TOWARD}
for how,KIND in KINDS.items():
    if not any(k[2]==KIND[0][0] for k in E): continue
    print(' held '+how)
    for name,rows in zip(('R2','L2','the pump'),KIND): noses(name,rows)
    noses('all',[r for k in KIND for r in k])
print('when the body is first within 2 cm of the stance held, s after the stand, middle')
for row in TWELVE[4:]+[r for k in TOWARD[:2] for r in k]:
    T=pairs(row); a=[low(w+(row,)) for w,_,_ in T]; b=[low(w+(row+'+path',)) for w,_,_ in T]
    if T: print(f"  {row:12s} {mid([x for x in a if x is not None]):.2f} -> {mid([x for x in b if x is not None]):.2f} (never: {a.count(None)}, {b.count(None)} of {len(T)})")
print('\nLINE 7, L2 at the stand, stick at 0.2 s')
for lab,x in(('2.5 s',2.5),('5 s',5)) if any(k[2]=='l2-0.2' for k in E) else ():
    S=[(w,least(w+('l2-0.2',),a),least(w+('l2-0.2+path',),b)) for w,a,b in pairs('l2-0.2') if life(a)<x<=life(b)]
    a=[s for s in S if s[1] is not None and s[1]<.6]; b=[s for s in S if s[2] is not None and s[2]>=.75]; both=[s for s in S if s in a and s in b]
    print(f"  saved by {lab}: {len(S)}; today under 0.6 of the weight {len(a)}, with the switch never under 0.75 {len(b)}, both {len(both)}: {'HOLDS' if S and 3*len(both)>=2*len(S) else 'FAILS'} | least push, middle {mid([s[1] for s in S if s[1] is not None]):.2f} -> {mid([s[2] for s in S if s[2] is not None]):.2f}")
print('\nThe push from 0.2 to 1.2 s on the waves (middle of the least, middle of the most), surfers who stand to 1.2 s with both')
for row in TWELVE[4:]+PUMP+[r for k in TOWARD for r in k]:
    if not any(k[2]==row for k in E): continue
    T=[(a,b) for w,a,b in pairs(row) if min(life(a),life(b))>1.25 and a['push'] and b['push']]
    print(f"  {row:12s} {len(T):2d}: {mid([a['push'][0] for a,b in T]):.2f} to {mid([a['push'][2] for a,b in T]):.2f} -> {mid([b['push'][0] for a,b in T]):.2f} to {mid([b['push'][2] for a,b in T]):.2f}")
