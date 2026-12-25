"""The exact steady solitary wave on flat water (full nonlinear equations), by the conformal map: c2 K e = g e + g (e K e + K(e2)/2), K = k coth(k d).
Units: depth d = 1, g = 1. Solved by Petviashvili's iteration for a given speed; the speed is searched for the wanted height."""
import numpy as np
def solve(F,N=16384,L=60.,e=None,tol=1e-12,it=4000):
    al=(np.arange(N)-N/2)*L/N; k=2*np.pi*np.fft.rfftfreq(N,L/N); K=np.where(k>0,k/np.tanh(np.maximum(k,1e-9)),1.); op=lambda v: np.fft.irfft(K*np.fft.rfft(v),N); A=F*F*K-1
    if e is None: a=F*F-1; e=a/np.cosh(np.sqrt(.75*a)*al)**2
    for n in range(it):
        q=e*op(e)+.5*op(e*e); lh=np.fft.irfft(A*np.fft.rfft(e),N); M=np.dot(lh,e)/np.dot(q,e); new=np.fft.irfft(np.fft.rfft(q)/A,N)*M*M; r=np.abs(new-e).max(); e=new
        if not np.isfinite(r): return None
        if r<tol: break
    return al,k,e,r,n
def height(a,**kw):
    lo,hi=1.0+.3*a,1.2935; hi=min(hi,1+.5*a+.03); e=None
    for _ in range(40):
        F=.5*(lo+hi); s=solve(F,**kw)
        if s is None or s[2].max()>a: hi=F
        else: lo=F
        if hi-lo<1e-7: break
    return F,s
def field(F,s,nb=70):
    """x, y, u, v on lines of equal depth in the map (the water at rest far away)."""
    al,k,e,_,_=s; N=len(al); E=np.fft.rfft(e); b=-(1-np.linspace(0,1,nb)**1.0)**1.0; b=np.linspace(-1,0,nb); X=[];Y=[];U=[];V=[]; kk=np.maximum(k,1e-12)
    for be in b:
        den=1-np.exp(-2*kk); ch=(np.exp(kk*be)+np.exp(-kk*(be+2)))/den; sh=(np.exp(kk*be)-np.exp(-kk*(be+2)))/den; sh[0]=be+1; kch=k*ch; kch[0]=1.
        y=be+np.fft.irfft(E*sh,N); xa=1+np.fft.irfft(E*kch,N); ya=np.fft.irfft(1j*k*E*sh,N); G=E*ch/1j; G[0]=0; G[-1]=0
        x=al*(1+E[0].real/N)+np.fft.irfft(G,N); w=-F/(xa+1j*ya); X.append(x);Y.append(y);U.append(F+w.real);V.append(-w.imag)
    return map(np.array,(X,Y,U,V))
if __name__=='__main__':
    for a in (.3,.5,.6,.7,.75):
        F,s=height(a); X,Y,U,V=field(F,s); q=(U[-1]-F)**2+V[-1]**2; print(a,'speed',round(F,5),'height',round(s[2].max(),5),'pressure at the surface off by',f"{np.abs(q/2+Y[-1]-F*F/2).max():.1e}",'flow at the crest / speed',round(U[-1].max()/F,3),'steps',s[4],'residue',f'{s[3]:.0e}')
