# far.py <run,…> [cut s] [green]: by hand's reach and wave or pace: down the wave, falls to win, under water, up after 2 and 3 s within the first `cut` s, and of those down: up 2 s later and how fast; with the press (from the feet's middle, + toward the nose) and the nose on the water
import json,sys,os,numpy as np,collections
from press import load
CUT=float(sys.argv[2]) if len(sys.argv)>2 else 4.; pt=sys.argv[3] if len(sys.argv)>3 else 'w'; G=collections.OrderedDict()
def way(x,c):
    g=lambda k:x[:,c[k]]; bad=(g('ahead')<-.3)|(g('deck')>.5); dn=(g('share')<.45)&(g('through')>=6)&(g('ahead')>0); t=g('t')
    return (t[np.argmax(bad)] if bad.any() else 99, t[np.argmax(dn)] if dn.any() else 99, bool((g('deck')>.5).any()))
for run in sys.argv[1].split(','):
    w='-'.join(run.split('-')[1:]); P={}
    for d,x,c in load(pt+'-'+w):
        n=d['plan']['name'].split('|',1)
        if n[0]=='soles': P[n[1]]=way(x[x[:,c['t']]<=CUT],c)
    for d,x,c in load(run):
        h,n=d['plan']['name'].split('|',1); n=n.replace('|forward|','|none|')
        if h in('soles',) or n not in P: continue
        t=x[:,c['t']]; fell=99 if d['fell'] is None or d['fell']>CUT else d['fell']; bad,dn=P[n][:2]; q=x[(t<=CUT)&(t<fell)]; mine=way(q,c) if len(q) else (99,99,False)
        down=mine[1]<99; F=99 if d['fell'] is None else d['fell']; late=(np.nan,)*3
        if down and t[-1]>=mine[1]+1.95 or (down and F<mine[1]+2): up=F>=mine[1]+2; late=(1,up,x[np.searchsorted(t,min(mine[1]+2,t[-1]))-1,c['through']] if up else np.nan)
        m=(t>.4)&(t<=1)&(t<fell); pr=np.median(q_[:,c['copz']]*100+27.4) if len(q_:=x[m]) else np.nan; no=np.median(q_[:,c['wtrim']]) if len(q_) else np.nan
        m2=(t>1)&(t<=2)&(t<fell); q2=x[m2]; pr2=np.median(q2[:,c['copz']]*100+27.4) if len(q2) else np.nan
        row=(down,fell<99 and (fell<bad or dn<bad),fell<99,mine[2],fell>2,fell>3,dn<bad,*late,pr,pr2,no)
        for s in('all',w,'pace '+n.split('|')[1]): G.setdefault((s,h+' '+d['arm']),[]).append(row)
print('                                 n | down (perfect) | to win, all falls | under | up 2 s, 3 s | of the down: seen, up 2 s later, m/s | press .4-1, 1-2 s, nose')
for k,v in sorted(G.items()):
    a=np.array(v,float); f=lambda i:np.nanmedian(a[:,i]) if np.isfinite(a[:,i]).any() else np.nan
    print(f"{k[0]:12s} {k[1]:16s} {len(a):4d} | {int(a[:,0].sum()):3d} ({int(a[:,6].sum()):3d}) | {int(a[:,1].sum()):3d} {int(a[:,2].sum()):3d} | {int(a[:,3].sum()):3d} | {int(a[:,4].sum()):3d} {int(a[:,5].sum()):3d} | {int(np.nansum(a[:,7])):3d} {int(np.nansum(a[:,8])):3d} {f(9):5.1f} | {f(10):5.1f} {f(11):5.1f} {f(12):5.1f}")
