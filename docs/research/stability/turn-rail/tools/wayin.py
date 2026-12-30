# TF=<folder of the runs' folders> python wayin.py folder:tag:label … : the way into the lean (<folder>/runs/<tag>-<sea>). Full stick, from upright: body and board by time after the stick, and the most an inverted pendulum gets to:
# x the body's middle inside of the feet's, h above them; x'' = (x + d) N g / h - a, with N the load and a the feet's own way into the turn, both as ridden, d the push outside of the sole's middle
import json,os,sys,numpy as np,statistics as S
N=os.environ['TF']+'/'; D=180/np.pi; T=1/60; G=9.81; AT=(0,.25,.5,.75,1.0)
def rides(p):
    ls=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in ls if d.get('kind')=='sea'); C={k:i for i,k in enumerate(cols)}; m=np.memmap(p+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
    for d in ls:
        if d.get('kind')=='ride' and d['name'].startswith('count') and float(d['name'].split()[2])>.99: yield d,np.array(m[d['at']:d['at']+d['count']],float),C
sm=lambda y,n=5:np.convolve(np.pad(y,n//2,mode='edge'),np.ones(n)/n,'valid')
def one(d,m,C):
    on=np.abs(m[:,C['stick']])>.05
    if not on.any(): return None
    a=int(np.argmax(on)); e=a+61
    if a<4 or e+3>=len(m) or not (m[a:e+3,C['phase']]==m[a,C['phase']]).all() or not (np.abs(m[a+8:a+60,C['stick']])>.9).all(): return None
    q=m[a-3:e+3]; g=lambda k:q[:,C[k]]; x,y,z,w=(g(k) for k in ('qx','qy','qz','qw'))
    beam=np.stack([1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],1); p=np.stack([g('px'),g('py'),g('pz')],1); feet=p-beam*g('copx')[:,None]; com=np.stack([g('bx'),g('by'),g('bz')],1)
    across=beam.copy(); across[:,1]=0; across/=np.linalg.norm(across,axis=1)[:,None]
    # inside of the turn: + where the body goes
    s=np.sign(q[40,C['bank']]) or 1; r=com-feet; X=(r*across).sum(1); s=np.sign(X[45]); X=s*X; H=r[:,1]; copx=s*g('copx')*np.abs((beam*across).sum(1))
    vf=np.gradient(feet,T,axis=0); af=np.gradient(vf,T,axis=0); a_in=sm(s*(af*across).sum(1)); av=sm(np.gradient(sm(g('bvy'),3),T)); load=np.maximum(0.05,1+av/G)
    X1=np.gradient(X,T); i0=3; out={}
    def go(push):
        xx,v=X[i0],np.mean(X1[i0-1:i0+2]); o=[xx]
        for i in range(i0,i0+60):
            dd=push(i); acc=(xx+dd)*load[i]*G/max(.35,H[i])-a_in[i]; v+=acc*T; xx+=v*T; o.append(xx)
        return np.array(o)
    act=lambda i:-copx[i]
    sim={'as ridden':go(act),'middle':go(lambda i:0),'edge':go(lambda i:.13*np.cos(np.radians(q[i,C['roll']]))),'edge 0.1 s':go(lambda i:.13 if i<i0+6 else act(i)),'edge 0.2 s':go(lambda i:.13 if i<i0+12 else act(i))}
    k=[i0+int(round(t*60)) for t in AT]
    out['lean']=[np.degrees(np.arctan2(X[i],H[i])) for i in k]; out['bank']=[-abs(q[i,C['bank']]) if np.sign(q[i,C['bank']])!=np.sign(q[45,C['bank']]) else abs(q[i,C['bank']]) for i in k]
    out['roll']=[q[i,C['roll']]*np.sign(q[45,C['roll']]) for i in k]; out['feet']=[1000*copx[i] for i in k]; out['load']=[load[i] for i in k]; out['a']=[a_in[i]/G for i in k]; out['H']=[H[i] for i in k]
    for nm,o in sim.items(): out[nm]=[np.degrees(np.arctan2(o[i-i0],H[i])) for i in k]
    # What the nose would gain in that second if the board went on lying under the body as far behind it as ridden, the lean ending at 50 degrees.
    vb=np.hypot(g('vx'),g('vz')); un=np.abs(g('bank'))-np.abs(g('roll')); tan=lambda L,i:np.tan(np.radians(max(0,L-un[i])))
    for nm,o in sim.items(): out['nose '+nm]=[np.degrees(sum((tan(min(50,np.degrees(np.arctan2(o[i-i0],H[i]))),i)-tan(min(50,np.degrees(np.arctan2(X[i],H[i]))),i))*load[i]*G/max(3,vb[i])*T for i in range(i0,j+1))) for j in k]
    first=lambda o,v:next((j*T for j in range(len(o)) if o[j]>=v),None)
    for v in (30,40):
        out[f'body {v}']=first([np.degrees(np.arctan2(X[i],H[i])) for i in range(i0,i0+61)],v)
        for nm in ('middle','edge'): out[f'{nm} {v}']=first([np.degrees(np.arctan2(sim[nm][i-i0],H[i])) for i in range(i0,i0+61)],v)
    R0=np.abs(m[a:,C['roll']]); st=np.abs(m[a:,C['stick']]); z=min(len(R0),int(np.argmax(st[10:]<.1))+10+30 if (st[10:]<.1).any() else len(R0)); R0=R0[:z]; dp=R0.max(); j=int(np.argmax(R0>=.95*dp)); out['deep']=dp; out['deep_t']=j*T; out['rate']=.95*dp/(j*T)
    out['r34']=next((j*T for j in range(len(R0)) if R0[j]>=34),None); out['w']=d['wave']
    out['name']=d['name']; out['v']=q[i0,C['through']]
    return out
if __name__=='__main__':
    for sea,seas in (('Medium',('m1','m2','m3')),('Big',('b1','b2','b3'))):
        for arg in sys.argv[1:]:
            folder,tag,label=arg.split(':'); R=[]
            for s in seas:
                for d,m,C in rides(f'{N}{folder}/runs/{tag}-{s}'):
                    if (label=='today')!=(' today' in d['name']) or (label!='today' and ' fin' not in d['name']): continue
                    r=one(d,m,C)
                    if r and abs(r['bank'][0])<10: r['w']=(s,d['wave']); R.append(r)
            print(f'{sea} {label}, {len(R)} rides from upright, {S.median(r["v"] for r in R):.1f} m/s through the water; by',AT)
            for k in ('bank','lean','roll','feet','load','a','H','as ridden','middle','edge','edge 0.1 s','edge 0.2 s','nose edge 0.1 s','nose middle','nose edge'): print(f'   {k:10s}',' '.join(f'{S.median(r[k][j] for r in R):7.2f}' for j in range(len(AT))))
            f=lambda k:(sum(r[k] is not None for r in R), S.median(r[k] if r[k] is not None else 9 for r in R))
            print('   seconds to 30 / 40 degrees of body, (rides that get there in the first second, middle; 9: not half of them):',{k:f(k) for k in ('body 30','middle 30','edge 30','body 40','middle 40','edge 40')})
            print(f"   the board: deepest roll of the turn {S.median(r['deep'] for r in R):.0f}, 95 % of it after {S.median(r['deep_t'] for r in R):.2f} s, {S.median(r['rate'] for r in R):.0f} deg/s in the mean; 34 degrees reached by",f('r34'),'waves',len({r['w'] for r in R}))
