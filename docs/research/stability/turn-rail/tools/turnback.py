# TF=<folder of the runs> python turnback.py "b1 m1" tag:label …: a full first turn ended with the nose 30 or 45 degrees round, then the stick to the other side; counted from the throw
import json,sys,os,numpy as np,statistics as S
N=os.environ['TF']+'/'; D=180/np.pi
def rides(p):
    if not os.path.exists(p+'.f32'): return
    ls=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]
    if not any(d.get('kind')=='done' for d in ls): return
    cols=next(d['columns'] for d in ls if d.get('kind')=='sea'); C={k:i for i,k in enumerate(cols)}; m=np.memmap(p+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
    for d in ls:
        if d.get('kind')=='ride': yield d,np.array(m[d['at']:d['at']+d['count']],float),C
def one(d,m,C,turns=0):
    st=m[:,C['stick']]; s0=np.abs(st)>.3
    if not s0.any(): return None
    a=int(np.argmax(s0)); ph=m[:,C['phase']]==m[a,C['phase']]; e=len(m) if ph[a:].all() else a+int(np.argmax(~ph[a:])); T=m[:,C['t']]; qx,qy,qz,qw=(m[:,C[k]] for k in('qx','qy','qz','qw'))
    h=np.unwrap(np.arctan2(2*(qx*qz+qw*qy),1-2*(qx*qx+qy*qy)))*D; v=np.hypot(m[:,C['vx']],m[:,C['vz']]); w=np.unwrap(np.arctan2(m[:,C['vx']],m[:,C['vz']])); fell=e<len(m) or d.get('fell') is not None; sg=np.sign(st[a+3])
    i=min(a+75,e-1); way=turns*sg or np.sign(h[i]-h[a]) or 1; r=dict(last=T[e-1]-T[a],fell=fell,v0=v[a]*3.6); lean=lambda i:abs(m[i,C['bank']])
    b=np.where(st[a:e]*sg<-.25)[0]; r['thrown']=len(b)>0
    if not len(b): return r
    b=a+int(b[0]); r['blast']=T[e-1]-T[b]; n=way*(h-h[a]); r['nose']=n[b]; r['vb']=v[b]*3.6; r['leanb']=lean(b); r['ahead']=m[b,C['ahead']]; r['face']=m[b,C['face']]; r['t']=T[b]-T[a]
    z=min(e,b+60); r['most']=float(n[a:z].max()); top=a+int(np.argmax(n[a:z]))
    z2=min(e,b+150); r['back']=float(r['most']-n[top:z2].min())
    if z2-b>55:
        q=n[b:z2]; r['best']=float(max(q[i]-q[i+51] for i in range(len(q)-51))); j=int(np.argmax([q[i]-q[i+51] for i in range(len(q)-51)]))+b; r['bestg']=float(np.mean(np.abs(np.gradient(w[j:j+52],1/60))*v[j:j+52])/9.81); r['bestv']=float(np.mean(v[j:j+52])*3.6); r['roll']=float(np.max(np.abs(m[j:j+52,C['roll']])))
    return r
if __name__=='__main__':
    seas=sys.argv[1].split(); A=[x.split(':') for x in sys.argv[2:]]; X={}
    def side(R):
        # which way the nose goes with the stick at +1: what most of the rides do 1.25 s after it
        v=0
        for d,m,C in R:
            on=np.abs(m[:,C['stick']])>.3; a=int(np.argmax(on))
            if on.any() and a+75<len(m): qx,qy,qz,qw=(m[a:a+76,C[k]] for k in('qx','qy','qz','qw')); h=np.unwrap(np.arctan2(2*(qx*qz+qw*qy),1-2*(qx*qx+qy*qy))); v+=np.sign(h[-1]-h[0])*np.sign(m[a+3,C['stick']])
        return np.sign(v) or 1
    for tag,label in A:
        for s in seas:
            R=list(rides(N+f'{tag}-{s}')); w0=side(R) if R else 1
            for d,m,C in R:
                r=one(d,m,C,w0)
                if r: X.setdefault((s,d['wave'],d['name']),{})[label]=r
    L=[x[1] for x in A]; K=[k for k in X if all(l in X[k] for l in L)]; print(len(K),'hands,',len({k[:2] for k in K}),'waves; the same hands in all arms')
    med=lambda v:S.median(v) if len(v) else float('nan')
    def line(G,l):
        R=[X[k][l] for k in G]; B=[r for r in R if r['thrown']]; dn=lambda s:sum(r['fell'] and r['blast']<s for r in B); f=lambda q:med([r[q] for r in B if r.get(q) is not None])
        waves={}; 
        for k in G: waves.setdefault(k[:2],[]).append(X[k][l])
        up=sum(not(r['fell'] and r['last']<5) for r in R)
        return f"   {l:7s} thrown {len(B)} of {len(R)} after {f('t'):.2f} s at nose {f('nose'):.0f}, {f('vb'):.0f} km/h, lean {f('leanb'):.0f} | furthest {f('most'):.0f}, comes back {f('back'):.0f}, best .85 s {f('best'):.0f} deg at {f('bestv'):.0f} km/h {f('bestg'):.2f} g roll {f('roll'):.0f} | down in .6/1/1.5/2.5 s of the throw {dn(.6)}/{dn(1)}/{dn(1.5)}/{dn(2.5)} | up 5 s after the first stick {up}, 3 s after the throw {len(B)-dn(3)}; waves with half or more up at 5 s {sum(sum(not(r['fell'] and r['last']<5) for r in w)*2>=len(w) for w in waves.values())} of {len(waves)}"
    for sea in 'mb':
        for nm,f in (('all',lambda n:True),('30, full back',lambda n:' 30 ' in n and n.endswith(' 1')),('30, half back',lambda n:' 30 ' in n and n.endswith('0.5')),('45, full back',lambda n:' 45 ' in n and n.endswith(' 1')),('45, half back',lambda n:' 45 ' in n and n.endswith('0.5')),('tall',lambda n:' tall ' in n),('crouch',lambda n:' crouch ' in n),('compress',lambda n:' compress ' in n)):
            G=[k for k in K if k[0][0]==sea and f(k[2])]
            if not G: continue
            print({'m':'Medium','b':'Big'}[sea],nm,len(G))
            for l in L: print(line(G,l))
    if 'a' in L and 'w' in L:
        for sea in 'mb':
            G=[k for k in K if k[0][0]==sea]; last=lambda r:r['last'] if r['fell'] else 99; so=sum(last(X[k]['w'])<last(X[k]['a'])-.25 for k in G); la=sum(last(X[k]['w'])>last(X[k]['a'])+.25 for k in G); W={}
            for k in G: W.setdefault(k[:2],[]).append((min(last(X[k]['w']),6)-min(last(X[k]['a']),6)))
            print(sea,'railWet against the test version: falls later',la,'sooner',so,'of',len(G),'| waves better/worse in the mean:',sum(np.mean(v)>.1 for v in W.values()),sum(np.mean(v)<-.1 for v in W.values()),'of',len(W))
