"""pairbook.py TAG WAVES CHANGE: the energy book of each pair (`<hand> | CHANGE` against `<hand> | none`), summed from where the weight along the board begins to part. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
import pairs
tag,waves,SET=sys.argv[1],sys.argv[2].split(','),sys.argv[3]; T=[]
for w in waves:
    R=book.Run(tag,w)
    for arm in R.head['arms']:
        V={r['name']:(r,q) for r,q in R.each(arm)}
        for n,(r,q) in V.items():
            if not n.endswith(' | '+SET): continue
            r0,p=V[n.split(' | ')[0]+' | none']; m=min(len(q.x),len(p.x)); d=abs(q['copz'][:m]-p['copz'][:m]); st=np.argmax(d>.005) if (d>.005).any() else None
            if st is None: continue
            t=q['t'][:m]; e=min((r['fell'] or 9),(r0['fell'] or 9))-.15; six=next((i for i in range(st,m) if p['ahead'][i]<=4),m-1); end=min(int(np.searchsorted(t,e)),six,m-1)
            if end-st<12: continue
            A=book.grouped(q.book()[0]); B=book.grouped(p.book()[0]); dt=np.diff(q['t'][:end+1])[st:]; k=lambda G,x:float((G[x][st:end]*dt).sum())
            row=[t[end]-t[st],np.mean((q['copz']-0)[st:end])*1000-np.mean(p['copz'][st:end])*1000,np.mean(pairs.noseUp(q)[st:end]-pairs.noseUp(p)[st:end])]+[k(A,x)-k(B,x) for x in ('slope','flow','pressure','skin','fins','legs','net')]+[q.water[end]-p.water[end]]
            T.append(row); print('%s %-5s %-34s %.2f s | weight %+4.0f mm nose %+.1f deg | slope %+.1f flow %+.1f pressure %+.1f skin %+.1f fins %+.1f legs %+.1f = %+.1f | speed %+.1f km/h'%(w,arm,n,*row))
if T: print('middle: %.2f s, weight %+.0f mm, nose %+.1f | slope %+.1f flow %+.1f pressure %+.1f skin %+.1f fins %+.1f legs %+.1f = %+.1f | speed %+.1f'%tuple(np.median(np.array(T),0)))
