# told.py TAG=ARM~WORD … : the 42 hands on the four waves, each share the balance is told beside the first: turns, falls, how far the board comes round from above, by pairs and by the height on the wave at the throw
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
WS=[tuple(w.split(':')) for w in os.environ.get('WS','b1:5,b2:6,m1:4,m2:6').split(',')]; KIND=os.environ.get('KIND','time,nose').split(',')
def got(x):
    tag,arm=x.split('='); arm,_,w=arm.partition('~'); o={}
    for r in runs(tag,sorted({s for s,_ in WS})):
        if (r.sea,str(r.wave)) not in WS or r.name.split()[0] not in KIND or r.arm!=arm or not r.name.endswith(' '+w): continue
        d=more(look(r),r); d['lost']=r.fell; d['gone']=None
        if d['thrown']:
            i=int(np.searchsorted(r.t,d['over']-1e-3)); d['face']=float(r.c('face')[i]); d['lean']=float(np.degrees(r.c('bank')[i]))
            if r.fell is not None: d['gone']=r.fell-d['over']
            fx=2*(r.c('qx')*r.c('qz')+r.c('qw')*r.c('qy')); fz=1-2*(r.c('qx')**2+r.c('qy')**2); h=np.degrees(np.unwrap(np.arctan2(fz,fx))); m=min(len(h),i+120); s=h[i:m]
            # from the furthest up the wave to the furthest back, whichever way the wave runs
            up=[max(np.max(s[k:]-s[k]) for k in range(min(40,len(s)))) , max(np.max(s[k]-s[k:]) for k in range(min(40,len(s))))] if len(s)>2 else [0,0]; d['round']=max(up)
        o[r.sea,r.wave,r.name[:-len(w)-1]]=d
    return o
G={x:got(x) for x in a}; base=G[a[0]]; N=lambda L:len(L); c=lambda d,k:d['thrown'] and d.get(k) is not None; f=lambda d,s:d['gone'] is not None and d['gone']<=s
for x,o in G.items():
    H=[d for d in o.values() if d['thrown']]; C=sorted(d['c45'] for d in H if d['c45'] is not None)
    print(f"{x:16s} {len(o)} hands, thrown {len(H)} | to 20/45 below {sum(d['c20'] is not None for d in H)}/{len(C)}, 45 in 0.50/0.65/0.80/1.0 s {'/'.join(str(sum(v<=q for v in C)) for q in (.5,.65,.8,1))}, middle {F(mid(C),2) if C else '-'} | down after the throw within 1/2 s {sum(f(d,1) for d in H)}/{sum(f(d,2) for d in H)} | round from above, middle {F(mid([d['round'] for d in H]),0)}, past 80 {sum(d['round']>80 for d in H)}")
print('pairs against',a[0],'(thrown in both)')
for x in a[1:]:
    o=G[x]; K=[k for k in o if k in base and o[k]['thrown'] and base[k]['thrown']]; t=lambda q,p:f"{sum(q(base[k]) and p(o[k]) for k in K)}"
    def pr(q): return f"both {sum(q(base[k]) and q(o[k]) for k in K)}, only {a[0].split('~')[1]} {sum(q(base[k]) and not q(o[k]) for k in K)}, only told {sum(q(o[k]) and not q(base[k]) for k in K)}"
    print(f"{x:16s} {len(K)} | 45 below: {pr(lambda d:c(d,'c45'))} | down in 1 s: {pr(lambda d:f(d,1))} | in 2 s: {pr(lambda d:f(d,2))} | past 80: {pr(lambda d:d['round']>80)}")
if os.environ.get('MORE'):
    for x,o in G.items():
        out=[]
        for lo,hi,n in ((-9,.33,'lower third'),(.33,.67,'middle'),(.67,9,'upper third')):
            H=[d for d in o.values() if d['thrown'] and lo<=d['face']<hi]; out.append(f"{n} {len(H)}: 45 {sum(d['c45'] is not None for d in H)}, down 1/2 s {sum(f(d,1) for d in H)}/{sum(f(d,2) for d in H)}")
        print(x,'height at the throw |',' | '.join(out))
    for x,o in G.items():
        print(x,'by wave |',' | '.join(f"{s}:{w} thrown {sum(d['thrown'] for k,d in o.items() if k[0]==s and str(k[1])==w)}, 45 {sum(c(d,'c45') for k,d in o.items() if k[0]==s and str(k[1])==w)}, down {sum(d['thrown'] and f(d,1) for k,d in o.items() if k[0]==s and str(k[1])==w)}/{sum(d['thrown'] and f(d,2) for k,d in o.items() if k[0]==s and str(k[1])==w)}" for s,w in WS))
    for x,o in G.items():
        out=[]
        for t in ('/0.35','/0.5','/0.65','/0.8','/0','/15','/30'):
            for st in 'CL':
                H=[d for k,d in o.items() if k[2].endswith(t) and k[2].split()[1]==st and k[2].startswith('time' if '.' in t else 'nose') and d['thrown']]; out.append(f"{'button '+t[1:]+' s before' if '.' in t else 'nose at '+t[1:]} {st}: {sum(c(d,'c45') for d in H)}, {sum(f(d,1) for d in H)}/{sum(f(d,2) for d in H)} of {len(H)}")
        print(x,'by hand (45 below, down 1/2 s) |',' | '.join(out))
