"""pump.py <root> <arms> <seeds> [crouch|alone] [base arm]: the owner's pump twice, the movement score's own measures (claude/move-score tools/crouch.py, score.py) and claude/pump-rise's lines, on every ride still up 1.0 s after the stand."""
import json,sys,statistics as st
root,arms,seeds=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(','); kind=sys.argv[4] if len(sys.argv)>4 else 'crouch'; base=sys.argv[5] if len(sys.argv)>5 else arms[0]
P=1.05; CR,CO=0.195,0.30; MID=(CR+CO)/2; NEVER=99.0; TURN=2.0
line=MID if kind=='crouch' else CR/2
name='pumpcrouch' if kind=='crouch' else 'pump'
def load(a):
    D={}
    for s in seeds:
        q={}
        try: f=open(f'{root}/{a}/P/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            d=json.loads(l); sc=d.get('script') or ''
            if sc.split(':')[0]!=name: continue
            if d['kind']=='ride': q[(sc,d['wave'])]=d
            elif d['kind']=='summary' and d['stand'] is not None: D[(s,d['wave'],sc)]=(d['fellAfterStand'],d['cause'],q.get((sc,d['wave'])))
    return D
def unwrap(h):
    o=[h[0]]
    for x in h[1:]:
        d=(x-o[-1]+180)%360-180 if x is not None else 0
        o.append(o[-1]+d)
    return o
def way(F,a,b,sign):
    i,j=round(a*60),round(b*60)
    if len(F)<=j-3: return NEVER,None
    seg=F[i:j+1]; d0=seg[0]; far=max(seg,key=lambda x:sign*x)
    if sign*(far-d0)<0.02: return NEVER,far
    k=next(n for n,x in enumerate(seg) if sign*(x-d0-0.9*(far-d0))>=0); return k/60,far
def first(H,a,w,b):
    far=None
    for n in range(round(a*60),min(len(H),round(b*60)+1)):
        x=w*H[n]; far=x if far is None else min(far,x)
        if x-far>=TURN: return n/60-a
    return NEVER
med=lambda v:(st.median(v) if v else float('nan'))
DD={a:load(a) for a in arms}; keys=sorted(set.intersection(*[set(D) for D in DD.values()]))
keys=[k for k in keys if all(D[k][2] and len(D[k][2]['fo'])>66 for D in DD.values())]
print(name,'rides an arm',len(keys),'waves',len({k[:2] for k in keys}))
for a in arms:
    D=DD[a]; o={k:[] for k in('rise1','rise2','high1','high2','deep2','turnU1','turnU2','turn1','turn2','res','lf','let','sp','press2','t25','kn')}; both=[0,0]; n=len(keys); falls={'<2 s':0,'balance':0,'stall':0,'other':0}; T=[]
    for k in keys:
        t,c,q=D[k]; F=q['fo']; H=unwrap(q['h']); w=1 if k[2].endswith('left') else -1; T.append(8.0 if t is None else t)
        for i,t0 in enumerate((1.0,1.0+P)):
            r,h=way(F,t0,t0+0.6,-1); o[f'rise{i+1}'].append(r); 
            if h is not None: o[f'high{i+1}'].append(h)
            if i==1:
                r2,d=way(F,t0+0.6,t0+P,1)
                if d is not None: o['deep2'].append(d)
            ia,ib=round((t0+0.6)*60),round((t0+P)*60)
            if len(F)>ib and F[ia]<=line and F[ib]>=MID: both[i]+=1
            o[f'turnU{i+1}'].append(first(H,t0,w,t0+P)); o[f'turn{i+1}'].append(first(H,t0+0.6,-w,t0+0.6+P))
        g=round((1.0+P)*60)
        if len(F)>g+30:
            o['lf'].append(min(q['lf'][g:g+31])); o['let'].append(F[g]); o['kn'].append(max(q['kn'][g:g+31])); 
        e=round((1.0+2*P)*60)
        if len(F)>e: o['sp'].append(q['v'][e]*3.6)
        end=1.0+2*P+2.0
        rs=[x for x in q['q'][60:round(end*60)+1] if x is not None]
        if rs: o['res'].append(min(rs))
        if t is not None and t<=end+1e-6:
            v=[x for x in q['v'][-36:-18] if x is not None]
            falls['<2 s' if t<2 else 'stall' if v and st.median(v)<6 else 'balance' if c=='balance' else 'other']+=1
    f=lambda x:'never' if x>=NEVER else f'{x:.2f}'
    print(f"{a:8} up1 {f(med(o['rise1']))} up2 {f(med(o['rise2']))} s | least fold {med(o['high1']):.3f} {med(o['high2']):.3f} m | both stances {both[0]} {both[1]} | fold at 2nd let-go {med(o['let']):.3f} deepest {med(o['deep2']):.3f} | board up {f(med(o['turnU1']))} {f(med(o['turnU2']))} back {f(med(o['turn1']))} {f(med(o['turn2']))} s | falls to 2 s after {sum(falls.values())} {falls} | lowest reserve {med(o['res']):.3f} | feet least {med(o['lf']):.2f} | own knees {med(o['kn']):.2f} | {med(o['sp']):.1f} km/h | ride {med(T):.2f} s")
