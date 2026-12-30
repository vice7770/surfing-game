"""binds.py TAG WAVES: what holds the lean while the stick is out and the lean is still short of the one asked: the press against 100 mm (the plan slows), 125 (it stops) and 130 (the sole ends). Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
for w in sys.argv[2].split(','):
    R=book.Run(sys.argv[1],w)
    for arm in ('today','new'):
        for st in 'CLM':
            D=[]
            for r,q in R.each(arm,lambda n:n[0]==st):
                t=q['t']; on=np.argmax(q['stick']>.5) if (q['stick']>.5).any() else None
                if on is None: continue
                k=(t>t[on]+.5)&(t<(r['fell'] or 99)-.2)&(q['stick']>.7)&(abs(q['bank'])<abs(q['ask'])-3)
                D.append(np.stack([q.water/3.6,-q['copx']*1000,abs(q['bank']),abs(q['ask']),abs(q["sentAnkle"]),abs(q["rawAnkle"]),q['load'],abs(q['rail'])],1)[k])
            D=np.concatenate(D); D=D[np.isfinite(D).all(1)]
            for lo,hi in ((8,9.5),(9.5,11),(11,13.5)):
                E=D[(D[:,0]>=lo)&(D[:,0]<hi)]
                if len(E)<60: continue
                m=np.median(E,0); p=E[:,1]
                print('%s %-5s %s %4.1f-%4.1f m/s n %4d | lean %2.0f of %2.0f asked | press %3.0f mm, over 100: %2.0f %%, over 125: %2.0f %%, at the edge: %2.0f %% | ankle sent %.1f deg, at its range: %2.0f %% | load %.2f'%(w,arm,st,lo,hi,len(E),m[2],m[3],m[1],100*(p>100).mean(),100*(p>125).mean(),100*(p>129.5).mean(),m[4],100*(E[:,4]>14.0).mean(),m[6]))
