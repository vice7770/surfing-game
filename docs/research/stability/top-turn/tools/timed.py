# timed.py SEA:WAVE BASETAG=ARM~word TAG words… : words.py's line for a set of hands, the base cut to the same hands
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
W=a[0].split(','); S=(-.3,-.2,-.1,0,.1,.2,.3)
def got(tag,arm,word):
    o={}
    for r in runs(tag,sorted({w.split(':')[0] for w in W})):
        if f'{r.sea}:{r.wave}' not in W or r.name.startswith('trunk') or (arm and r.arm!=arm) or not r.name.endswith(' '+word): continue
        d=more(look(r),r); d['lost']=r.fell
        if d['thrown'] and d.get('topt') is not None:
            i=int(np.searchsorted(r.t,d['over']-1e-3)); k=i+int(round(d['topt']*60)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); L=np.convolve(r.c('load'),np.ones(3)/3,'same'); vy=np.gradient(np.convolve(r.c('hy'),np.ones(5)/5,'same'),1/60)
            f=lambda A,s:float(A[k+int(round(s*60))]) if 0<=k+int(round(s*60))<n else None
            for s in S: d[f'l{s}']=f(L,s); d[f'b{s}']=None if f(r.c('bank'),s) is None else f(r.c('bank'),s)*(np.sign(r.c('bank')[i]) or 1)
            sp=np.gradient(r.round,1/60); lows=next((j for j in range(k,min(n,k+36)) if L[j]<.6),None); ld=next((j for j in range(lows,n) if L[j]>=.8),None) if lows is not None else None
            if ld is not None: d['landt']=(ld-k)/60; d['landr']=float(-sp[min(ld,n-2)]); d['landb']=float(r.c('bank')[ld]*(np.sign(r.c('bank')[i]) or 1))
            sh=r.c('shoulders'); sh=sh*(np.sign(r.c('bank')[i]) or 1); d['sh0']=float(sh[max(i,k-6)]); d['sh1']=float(sh[min(n-1,k+12)]); e=min(n,k+12); d['tw']=float(np.min(r.c('sentTwist')[max(i,k-9):e])) if e>max(i,k-9) else None; d['spin0']=float(-sp[k:min(n-1,k+9)].min()*0-(sp[k:min(n-1,k+9)].min())) if n-1>k else None
            lo,hi=max(3,k-36),min(n-3,k+18); d['rise']=float(vy[lo:hi].max()) if hi>lo else None; d['sn']=float(np.nanmax(r.seen[i:min(n,i+90)])) if min(n,i+90)>i else None
        o[r.sea,r.wave,r.name[:-len(word)-1]]=d
    return o
def say(name,L):
    H=[d for d in L if d['thrown']]; C=[d for d in H if d.get('c45') is not None]; m=lambda k,z=2,Q=H:F(mid([d[k] for d in Q if d.get(k) is not None]),z); al=lambda d:99 if d['lost'] is None else d['lost']-d['over']; up=lambda s:sum(al(d)-d['topt']-d['c45']>=s for d in C)
    print(f"{name:6s} {len(L)} hands, thrown {len(H)} | 20/45 {sum(d.get('c20') is not None for d in H)}/{len(C)}, to 45 {m('c45',2,C)} (best {F(min([d['c45'] for d in C],default=None),2)}), up 0.5/1 s on {up(.5)}/{up(1)} | down 1/2 s {sum(al(d)<=1 for d in H)}/{sum(al(d)<=2 for d in H)} | highest {m('top',0)} seen {m('sn',0)} | quickest {m('rate',0)}, 45ers {m('rate',0,C)} | load {' '.join(m(f'l{s}') for s in S)} | rise {m('rise',1)} | lean at the highest, +0.1, +0.2, +0.3 {' '.join(m(f'b{s}',0) for s in (0,.1,.2,.3))} | in the first 0.15 s {m('spin0',0)} deg/s | landing {sum(d.get('landt') is not None for d in H)}: at {m('landt')} s, turning {m('landr',0)} deg/s, lean {m('landb',0)} | shoulders {m('sh0',0)} > {m('sh1',0)}")
bt,rest=a[1].split('='); arm,_,bw=rest.partition('~'); T_={w:got(a[2],None,w) for w in a[3:]}; K=set().union(*[set(o) for o in T_.values()]); B=got(bt,arm,bw)
say(bw,[d for k,d in B.items() if k in K])
for w,o in T_.items(): say(w,list(o.values()))
