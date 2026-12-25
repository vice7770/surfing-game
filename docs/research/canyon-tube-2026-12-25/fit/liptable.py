"""liptable.py : the table a builder takes: for three fine runs (height over the depth 0.92, 1.22, 1.50) at 21 shares of the fall (0 to 1.25), 27 places of the lip from the crest over the tip (place 12) back to where its
underside meets the wall (place 26), ahead of the crest and over the low water, in heights of the moment. The last frames before the landing have the meeting place on the wrong side: from 0.88 on the paths go straight on, past the run's own landing, until the lip meets the drawn wall."""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lipbook import frames,rows,ROWS,OUT_
from tubegeo import D,target
ps=np.linspace(0,1.25,21); out={'rows':ROWS,'tip':OUT_,'ps':ps.tolist(),'cases':[]}
for c,s in (('f17',.92),('b31f',1.22),('c14h',1.50)):
    T,Hv,F=frames(c); p=np.array([f[0] for f in F]); R=np.array([rows(f[1]) for f in F])
    # a tenth of the fall's running mean: single frames shiver by a cell or two of the run
    sm=lambda q: np.tensordot((lambda w: w/w.sum())(np.exp(-.5*((p-q)/.035)**2)*(p<=.9)),R,1)
    a,b=sm(.78),sm(.88); G=np.stack([sm(q) if q<=.88 else b+(b-a)*(q-.88)/.10 for q in ps]); fall=[float(np.interp(q,p,[f[2] for f in F])) for q in ps]
    out['cases'].append({'name':c,'over':s,'T_rootH':round(T/Hv**.5,4),'fall':np.round(fall,3).tolist(),'at':np.round(G,4).tolist()})
    A=np.array(G); q=np.linspace(0,1,400); wx,wy=target(q,Hv)/Hv,1-q
    def clear(g):
        # the lowest way from the outer half of the underside, tip and all, down to the approved wall, m
        r=g[OUT_-2:OUT_+8]; return float((r[:,1]-np.interp(r[:,0],wx,wy)).min())*Hv
    c_=np.array([clear(g) for g in G]); k=next((k for k in range(9,len(ps)) if c_[k]<=0),len(ps)-1); on=float(ps[k-1]+(ps[k]-ps[k-1])*c_[k-1]/max(1e-9,c_[k-1]-c_[k])) if c_[k]<=0 else float(ps[-1])
    out['cases'][-1]['lands']=round(on,3); print(c,'meets the approved wall at share %.2f = %.2f s after upright (%.3f rootH), %.2f m ahead of the crest (%.2f H); left between them at the run\'s own landing %.2f m'%(on,on*T,on*T/Hv**.5,np.interp(on,ps,A[:,OUT_,0])*Hv,np.interp(on,ps,A[:,OUT_,0]),c_[16]))
    d2=np.abs(A[:-2]-2*A[1:-1]+A[2:]).max(2)*Hv*100; print(c,'most bend from one age to the next two, cm',d2.max().round(1),'at',np.unravel_index(d2.argmax(),d2.shape),'tip at the landing',np.round(G[-1][OUT_]*Hv,2))
json.dump(out,open(D+'liptable.json','w')); print('numbers',len(ps)*ROWS*2*3)
