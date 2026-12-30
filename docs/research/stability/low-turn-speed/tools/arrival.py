"""arrival.py TAG WAVES: the last second before 3 m in front of the crest (or the nearest place, or the fall): the speed through the water term by term, and the energy in the wave's own frame, J/kg. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
for w in sys.argv[2].split(','):
    R=book.Run(sys.argv[1],w)
    for arm in R.head['arms']:
        V={}
        for r,q in R.each(arm):
            m=q.marks(); f=m['far']
            if f is None: continue
            six=next((i for i in range(f,len(q.x)) if q['ahead'][i]<=6),None)
            if six is None: continue
            t=q['t']; end=m['back'] if m['back'] is not None else len(q.x)-1; a=int(np.searchsorted(t,t[end]-1.0))
            if a<f or end-a<30: continue
            c=float(np.median(q['crest'])); M=q['boardMass'][0]+q['bodyMass'][0]; s=slice(a+1,end+1); dt=np.diff(t)[a:end]
            v=np.stack([q['vx'],q['vy'],q['vz']-c],1)[s]; E=lambda i: .5*((q['vx'][i])**2+(q['vz'][i]-c)**2+q['vy'][i]**2)
            y=q['y'] if 'y' in q.c else None
            P={}
            for k in book.HULL+book.BODY: F=q.v3(('F' if k in book.HULL else 'B')+k)[s]; P[k]=float(((F*v).sum(1)*dt).sum()/M)
            climb=float((v[:,1]*dt).sum()); b,_=q.book(); g=book.grouped(b); K={k:float((g[k][a:end]*dt).sum()) for k in ('slope','flow','pressure','skin','fins','legs','net')}
            key=(round(float(t[end]),2),round(float(q.water[end]),1))
            V[key]=(q.water[a],q.water[end],K['slope'],K['flow'],K['pressure'],K['skin'],K['fins'],K['legs'],E(a),E(end),climb*9.81,P['pressure']+P['buoyancy']+P['suction'],P['friction'],P['fins'],sum(P[k] for k in P if k not in('pressure','buoyancy','suction','friction','fins')),np.nanmean(q['load'][a:end]),np.median(abs(q['rail'][a:end])),np.median(abs(q['bank'][a:end])),q.nose[a],q.nose[end],m['back'] is not None,climb)
        A=np.array(list(V.values()),float); md=np.median
        if len(A)<2: print(w,arm,'too few'); continue
        print('%s %s, %d different rides (%d reach 3 m), the last second: speed %.0f -> %.0f km/h through the water | slope %+.1f flow %+.1f pressure %+.1f skin %+.1f fins %+.1f legs %+.1f'%(w,arm,len(A),A[:,20].sum(),*md(A[:,:8],0)))
        print('    in the wave frame, J/kg: speed %.1f -> %.1f; climbs %.2f m = %.1f; the water on the hull %+.1f, skin %+.1f, fins %+.1f, the rest of the water %+.1f | load %.2f, rail %.0f, lean %.0f, nose %.0f -> %.0f'%(md(A[:,8]),md(A[:,9]),md(A[:,21]),*md(A[:,10:15],0),md(A[:,15]),md(A[:,16]),md(A[:,17]),md(A[:,18]),md(A[:,19])))
