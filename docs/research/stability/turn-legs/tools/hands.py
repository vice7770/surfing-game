"""hands.py <folder> [swell] [arm]: today (`sq`) against the new law (`crouchsq`) by what the hands do; every ride that is worse by the project's rule, with what it was, and how many are better by it."""
import json,glob,re,sys
from statistics import median
D=sys.argv[1]; W=sys.argv[2] if len(sys.argv)>2 else 'big'; B=sys.argv[3] if len(sys.argv)>3 else 'crouchsq'
S={};F={}
wrap=lambda d:(d+180)%360-180
for f in sorted(glob.glob(f'{D}/{W}_s*.jsonl')):
    s=int(re.search(r's(\d+)\.',f)[1])
    for l in open(f):
        if not l.endswith('\n') or not l.startswith(('{"kind":"f"','{"kind":"summary"')): continue
        d=json.loads(l); st,side,h,a=d['script'].split(':'); k=(s,d['wave'],side,st+' '+h,a)
        if a not in ('sq',B): continue
        if d['kind']=='summary':
            if d['stand'] is not None: S[k]=d
        elif d['at']: F.setdefault(k,{})[round(d['tS']*60)]=d
        elif k not in S: S[k]={'fellAfterStand':d['tS'],'cause':'?','stand':0}
for k in F:
    if k not in S and max(F[k])>=479: S[k]={'fellAfterStand':None,'cause':None,'stand':0}
fe=lambda k:99 if S[k]['fellAfterStand'] is None else S[k]['fellAfterStand']; n=lambda k:k[:4]+(B,)
P=[k for k in S if k[4]=='sq' and n(k) in S]
H=sorted({k[3] for k in P},key=lambda h:(h.startswith('none'),h)); seas=sorted({k[0] for k in P})
def row(name,Q):
    x=[(fe(k),fe(n(k))) for k in Q]; end=7 if ' m' in name else 5
    c=lambda t:f'{sum(a<=t for a,b in x)}->{sum(b<=t for a,b in x)}'
    no=[]
    for k in Q:
        z=12 if 'e2' in k[3] else 210 if k[3].split()[1].startswith('m') else 60; sg=(1 if k[2]=='left' else -1)*(-1 if z==210 else 1); X,Y=F.get(k,{}),F.get(n(k),{})
        if all(q in X and q in Y for q in (z,z+60)): no.append(sg*wrap(wrap(Y[z+60]['hd']-Y[z]['hd'])-wrap(X[z+60]['hd']-X[z]['hd'])))
    eq=sum(F.get(k,{}).keys()==F.get(n(k),{}).keys() and all({**F[k][q],'script':0}=={**F[n(k)][q],'script':0} for q in F.get(k,{})) for k in Q)
    print(f'{name:18s} n {len(Q):3d} | by 5 s {c(5)}  7 s {c(7)}  8 s {c(8)} | lost {sum(b<=end<a for a,b in x)} saved {sum(a<=end<b for a,b in x)} (to {end} s) | by sea '+' '.join(f"{sum(fe(k)<=end for k in Q if k[0]==s)}->{sum(fe(n(k))<=end for k in Q if k[0]==s)}" for s in seas)+(f' | nose {median(no):+.1f} ({len(no)})' if no else '')+f' | equal {eq}')
for h in H: row(h,[k for k in P if k[3]==h])
L=[k for k in P if k[3].startswith('crouch')]
row('all with L2',L); row('all',P)
v=[F[k][60]['vW'] for k in P if 60 in F.get(k,{})]
if v: print('speed at 1.0 s, middle %.1f, %.1f to %.1f m/s'%(median(v),min(v),max(v)),'waves',{s:sorted({k[1] for k in P if k[0]==s}) for s in seas})
bal=lambda k:S[k]['cause'] in ('balance','?')
better=[k for k in P if fe(k)<99 and (fe(n(k))==99 or (bal(k) and fe(k)<=fe(n(k))-.25))]; print('better by the rule over 8 s',len(better),'of them never down',sum(fe(n(k))==99 for k in better))
print('worse by the rule, whole 8 s:')
for k in P:
    a,b=fe(k),fe(n(k))
    if b<99 and (a==99 or (bal(n(k)) and b<=a-.25)):
        Y=F[n(k)]; e=max(Y); t=next((round(i/60,1) for i in sorted(Y) if i>30 and Y[i]['vW']<6),None)
        print('  ',k[:4],a,S[k]['cause'],'->',b,S[n(k)]['cause'],f"| last vW {Y[e]['vW']:.1f} lean {Y[e]['b']:.0f} roll {Y[e]['rl']:.0f} left {Y[e]['rm']:.2f}, under 6 m/s from {t}, froth in the last s {max(abs(Y[i]['fr']) for i in Y if i>e-60):.2f}")
