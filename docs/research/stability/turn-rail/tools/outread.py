# TF=<folder of the runs' folders> python outread.py "b1 m1" folder:tag:infix:label …: the same hands with and without the feet pressing outward first; infix: p0, p1, p2, or - for runs without one; the first arm is the one the others are paired with
import json,os,sys,numpy as np,statistics as S
N=os.environ['TF']+'/'; D=180/np.pi; AT=(.25,.5,.75,1.0,1.5); PRE=os.environ.get('PRE','count')
def rides(p):
    if not os.path.exists(p+'.jsonl'): return
    ls=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in ls if d.get('kind')=='sea'); C={k:i for i,k in enumerate(cols)}; m=np.memmap(p+'.f32',dtype=np.float32,mode='r'); m=m[:len(m)//len(cols)*len(cols)].reshape(-1,len(cols))
    for d in ls:
        if d.get('kind')=='ride' and d['at']+d['count']<=len(m): yield d,np.array(m[d['at']:d['at']+d['count']],float),C
def one(d,m,C):
    st=m[:,C['stick']]; on=np.abs(st)>.05
    if not on.any(): return None
    a=int(np.argmax(on)); sg=np.sign(st[a+3]) if a+3<len(m) else np.sign(st[a]); ph=m[:,C['phase']]==m[a,C['phase']]; e=len(m) if ph[a:].all() else a+int(np.argmax(~ph[a:])); T=m[:,C['t']]; qx,qy,qz,qw=(m[:,C[k]] for k in('qx','qy','qz','qw'))
    h=np.unwrap(np.arctan2(2*(qx*qz+qw*qy),1-2*(qx*qx+qy*qy)))*D; v=np.hypot(m[:,C['vx']],m[:,C['vz']]); w=np.unwrap(np.arctan2(m[:,C['vx']],m[:,C['vz']])); fell=e<len(m) or d.get('fell') is not None
    way=np.sign(m[min(a+40,e-1),C['bank']]) or 1; hs=1 if d['swayh']>0 else -1; n=(h-h[a])*hs*sg; at=lambda y,t:float(y[a+int(round(t*60))]) if a+int(round(t*60))<e else None
    r=dict(last=T[e-1]-T[a],fell=fell,lean0=abs(m[a,C['bank']]),v0=v[a]*3.6)
    for t in AT: r[f'nose {t}']=at(n,t); r[f'body {t}']=at(m[:,C['bank']]*sg*d['sbank'],t); r[f'board {t}']=at(m[:,C['roll']]*sg*d['sroll'],t)
    r['nose 2.0']=at(n,2.0); r['feet .05']=None
    f=m[:,C['copx']]*sg*d['scop']*1000
    for t in (.05,.1,.15,.2,.25,.5): r[f'feet {t}']=at(f,t)
    z=min(e,a+60); q=n[a:z]; r['wrong']=float(-q.min()); after=np.where(q[int(np.argmin(q)):]>0)[0]; r['wrongfor']=(int(np.argmin(q))+int(after[0]))/60 if len(after) else 1.0
    z=min(e,a+150); q=n[a:z]
    if len(q)>55: g=[q[i+51]-q[i] for i in range(len(q)-51)]; j=int(np.argmax(g)); r['best']=float(g[j]); r['bestv']=float(v[a+j:a+j+52].mean()*3.6)
    r['deep']=float(np.abs(m[a:min(e,a+100),C['roll']]).max()); r['bar']=float(m[a:min(e,a+60),C['reserve']].min()) if 'reserve' in C else None
    r['back30']=None; return r
def signs(R):
    # the columns' own signs, from rides a half second into a full stick
    out={}
    for d,m,C in R:
        st=m[:,C['stick']]; on=np.abs(st)>.9
        if not on.any(): continue
        a=int(np.argmax(on)); i=a+36
        if i>=len(m): continue
        qx,qy,qz,qw=(m[:,C[k]] for k in('qx','qy','qz','qw')); h=np.unwrap(np.arctan2(2*(qx*qz+qw*qy),1-2*(qx*qx+qy*qy)))
        j=min(len(m)-1,a+75)
        for k,v in (('sbank',m[i,C['bank']]),('sroll',m[i,C['roll']]),('scop',m[i,C['copx']]),('swayh',h[j]-h[a])): out.setdefault(k,[]).append(np.sign(v)*np.sign(st[a]))
    return {k:(1 if sum(v)>0 else -1) for k,v in out.items()}
if __name__=='__main__':
    seas=sys.argv[1].split(); A=[x.split(':') for x in sys.argv[2:]]; X={}
    for folder,tag,infix,label in A:
        for s in seas:
            R=[x for x in rides(f'{N}{folder}/runs/{tag}-{s}') if x[0]['name'].startswith(PRE) and (infix=='-' and ' today' not in x[0]['name'] and not any(f' p{i}' in x[0]['name'] for i in '012') or f' {infix}' in x[0]['name'])]
            sg=signs(rides(f'{N}{folder}/runs/{tag}-{s}'))
            for d,m,C in R:
                d.update(sg); r=one(d,m,C)
                if r: X.setdefault((s,d['wave'],d['name'].replace(f' {infix}','')),{})[label]=r
    L=[x[3] for x in A]; K=[k for k in X if all(l in X[k] for l in L)]; med=lambda v:S.median(v) if len(v) else float('nan')
    show=lambda G,l,k:med([X[g][l][k] for g in G if X[g][l].get(k) is not None])
    for sea in 'mb':
        for nm,f in [('all',lambda n:True)]+[(s,lambda n,s=s:f' {s} ' in n) for s in ('tall','crouch','compress') if len(sys.argv)<9 or True]:
            G=[k for k in K if k[0][0]==sea and f(k[2])]
            if not G: continue
            print({'m':'Medium','b':'Big'}[sea],nm,len(G),'hands,',len({k[:2] for k in G}),'waves')
            for l in L:
                dn=lambda s:sum(X[k][l]['fell'] and X[k][l]['last']<s for k in G); sh=lambda p,ts:'/'.join(f'{show(G,l,f"{p} {t}"):.0f}' for t in ts)
                print(f"   {l:8s} nose .25/.5/.75/1/1.5/2 s {sh('nose',(.25,.5,.75,1.0,1.5,2.0))} | wrong way {show(G,l,'wrong'):.1f} deg for {show(G,l,'wrongfor'):.2f} s | body .25/.5/.75/1 {sh('body',AT[:4])} board {sh('board',AT[:4])} | feet inside at .05/.1/.15/.2/.25/.5 s {sh('feet',(.05,.1,.15,.2,.25,.5))} mm | best .85 s {show(G,l,'best'):.0f} at {show(G,l,'bestv'):.0f} km/h | down 1/2.5 s {dn(1)}/{dn(2.5)}, up at 5 s {sum(not(X[k][l]['fell'] and X[k][l]['last']<5) for k in G)}")
            a=L[0]
            for l in L[1:]:
                d=lambda key:med([X[k][l][key]-X[k][a][key] for k in G if X[k][l].get(key) is not None and X[k][a].get(key) is not None]); last=lambda r:r['last'] if r['fell'] else 99
                W={}
                for k in G:
                    if X[k][l].get('nose 1.0') is not None and X[k][a].get('nose 1.0') is not None: W.setdefault(k[:2],[]).append(X[k][l]['nose 1.0']-X[k][a]['nose 1.0'])
                so=[k for k in G if last(X[k][l])<last(X[k][a])-.25]; la=sum(last(X[k][l])>last(X[k][a])+.25 for k in G)
                print(f"      {l} less {a}, pairs: nose .5/.75/1/1.5 s {d('nose 0.5'):+.1f}/{d('nose 0.75'):+.1f}/{d('nose 1.0'):+.1f}/{d('nose 1.5'):+.1f}, wrong way {d('wrong'):+.1f}, body .5 s {d('body 0.5'):+.1f}, board {d('board 0.5'):+.1f}; waves further after 1 s {sum(S.median(v)>0 for v in W.values())} of {len(W)}; falls sooner {len(so)} later {la}")
                if os.environ.get('NAMES') and nm=='all':
                    c={}
                    for k in so: c[k[2]]=c.get(k[2],0)+1
                    print('        sooner:',c)
