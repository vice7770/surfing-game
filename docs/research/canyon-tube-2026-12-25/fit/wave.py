"""One moment of a recorded Big wave with the tube on it: the crest line, the sections every 12 cm along the crest and the closed pocket behind the landing.
Frame: x along the beach (the wave runs to -x), s = metres toward the beach, y up from still water. a = metres ahead of the breaking point."""
import json,numpy as np,sys
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tubegeo import *
R=os.environ.get('REC',D+'../../rec')+'/'
def load(rec,wave,t0):
    h=json.load(open(R+rec+'.json')); W,D_=h['w'],h['d']; size=W*D_*2+h['cols']*len(h['rowZ'])
    k=int(np.argmin([abs(s[0]-t0) for s in h['steps']])); f=open(R+rec+'.bin','rb'); f.seek(k*size); eta=np.frombuffer(f.read(W*D_*2),'<i2').reshape(D_,W)*1e-4
    rows=[r for r in json.load(open(R+rec+'.table11.json'))['rows'] if r['wave']==wave and abs(r['t']-h['steps'][k][0])<1e-3 and 'H' in r]
    pace=[r for r in json.load(open(R+rec+'.table11.json'))['rows'] if r['wave']==wave and r['a']==0 and abs(r['t']-t0)<=.5]
    V=-(pace[-1]['front']-pace[0]['front'])/(pace[-1]['t']-pace[0]['t'])
    return dict(eta=eta,x0=h['x0'],z0=h['z0'],W=W,D=D_,rows=sorted(rows,key=lambda r:r['a']),front=rows[0]['front'],V=V,c=rows[0]['c'],still=np.array(h['still']).reshape(D_,W),t=h['steps'][k][0])
def bil(M,q,x,z):
    gx=np.clip(np.asarray(x)-q['x0'],0,q['W']-1.001); gz=np.clip(np.asarray(z)-q['z0'],0,q['D']-1.001); i=gx.astype(int); k=gz.astype(int); a=gx-i; b=gz-k
    return (M[k,i]*(1-a)+M[k,i+1]*a)*(1-b)+(M[k+1,i]*(1-a)+M[k+1,i+1]*a)*b
def sm(v,n):
    k=np.hanning(2*n+3)[1:-1]; k/=k.sum(); return np.convolve(np.pad(v,(n,n),'edge'),k,'valid')
NB,NP,NF=36,128,44
class Tube:
    def __init__(s,q,run,dx=.12,ahead=34,behind=40,scaleH=1.0):
        s.q=q; s.run=run; f=q['front']; s.x=np.arange(f-ahead,f+behind,dx); s.a=f-s.x
        g=lambda k: np.interp(s.a,[r['a'] for r in q['rows']],[r[k] for r in q['rows']])
        # the solver's own crest line, followed from the white's end both ways
        z=np.zeros_like(s.x); i0=int(np.argmin(abs(s.a))); z0=q['rows'][0]['zc']
        for step in (1,-1):
            zc=z0
            for i in (range(i0,len(s.x)) if step>0 else range(i0,-1,-1)):
                c=np.arange(zc-2.5,zc+2.5,.1); e=bil(q['eta'],q,s.x[i],c); zc=.5*zc+.5*c[np.argmax(e)]; z[i]=zc
        s.zc=sm(z,14); near=s.a>=0
        s.top=sm(bil(q['eta'],q,s.x,s.zc),10)
        low=np.array([bil(q['eta'],q,s.x[i],np.arange(s.zc[i]+2,s.zc[i]+11,.25)).min() for i in range(len(s.x))]); s.low=sm(low,14)
        s.g=np.clip((20.5-s.a)/(20.5-4.3),0,1)**2; s.d=np.where(s.a>12,g('d')*np.clip((20-s.a)/8,0,1),g('d')); s.L=g('L'); s.m=g('m')
        s.V=q['V']; s.H=(s.top-s.low)
        # the tube's own height: the wave's where it breaks, less what our run's crest loses while the lip flies
        Hb=np.interp(1.0,s.a[::-1],s.H[::-1]); s.Hb=Hb*scaleH; s.T=run.T*np.sqrt(s.Hb/run.Hv); s.tau=-s.a/s.V
        s.land=-s.T*s.V
        fall=1-.08*smooth(s.tau/s.T); hold=s.Hb*fall; w=smooth((s.land-3.5-s.a)/6); s.h=np.where(s.a>1,s.H,np.where(s.a>-.5,s.H,hold)); k=(s.a<=1)&(s.a>-2); s.h=np.where(s.a>1,s.H,s.H*(1-smooth((1-s.a)/2.5))+hold*smooth((1-s.a)/2.5)); s.h=sm(s.h*(1-w)+s.H*.95*w,6)
        # crest line of the drawn wave: the sea's own, a step forward as on the wall
        s.zd=sm(s.zc+np.where(s.a<0,s.d[i0],s.d),12)
        s.i0=i0; s.vert=run.at(0)
    def wall(s,i):
        """The approved wall's section (steepMap.ts), as the run's 128 places by their height."""
        H=max(.1,s.h[i]); q_=np.clip(s.vert[:,1],0,1); x=np.empty(128); y=np.empty(128)
        for j in range(128):
            if j<=32:
                u=(j-32)/32*4.6; zz=s.zc[i]+u; x[j]=s.zd[i]+u-0*u if s.g[i]>0 else zz; y[j]=float(bil(s.q['eta'],s.q,s.x[i],zz)); w=smooth(1+u/3)*smooth(s.g[i]/.25); y[j]=y[j]*(1-w)+(s.low[i]+H)*w
            elif j<=112:
                r=(j-32)/80; 
                p=smooth(r**.75)*.999 if False else None
                # by the way along the face
                uu=s.L[i]*r**1.6; tt=uu/(uu+(s.m[i]/(s.L[i]-s.m[i]))*(s.L[i]-uu)); pp=float(smooth(tt)); g=s.g[i]
                x[j]=s.zd[i]+float(target(pp,H))**g*uu**(1-g); y[j]=s.low[i]+H*(1-pp); own=float(bil(s.q['eta'],s.q,s.x[i],s.zc[i]+uu)); w=smooth(g/.25); y[j]=own*(1-w)+y[j]*w
            else:
                foot=s.zd[i]+float(target(1,H))**s.g[i]*s.L[i]**(1-s.g[i]); x[j]=foot+(j-112)/15*3.2; own=float(bil(s.q['eta'],s.q,s.x[i],s.zc[i]+s.L[i]+(j-112)/15*3.2)); w=1-smooth((j-112)/15); w*=smooth(s.g[i]/.25); y[j]=own*(1-w)+s.low[i]*w
        return x,y
    def tube(s,i):
        P=s.run.at(min(s.tau[i],s.T*.985)*s.run.T/s.T); H=s.h[i]; x=s.zd[i]+P[:,0]*H; y=s.low[i]+P[:,1]*H
        return x,y
    def section(s,i):
        a=s.a[i]; w=float(smooth((1.6-a)/2.4))
        if w<=0: return s.wall(i)
        t=s.tube(i)
        if w>=1: return t
        # both by the way along the face, so that heights meet heights
        X,Y=s.wall(i); 
        def re(x,y,lo,hi,n):
            d=np.r_[0,np.cumsum(np.hypot(np.diff(x[lo:hi+1]),np.diff(y[lo:hi+1])))]; e=np.linspace(0,d[-1],n); return np.interp(e,d,x[lo:hi+1]),np.interp(e,d,y[lo:hi+1])
        ox=X.copy(); oy=Y.copy(); 
        # give the wall's places the run's own shares of the way
        d=np.r_[0,np.cumsum(np.hypot(np.diff(t[0][32:113]),np.diff(t[1][32:113])))]; d/=d[-1]; D0=np.r_[0,np.cumsum(np.hypot(np.diff(X[32:113]),np.diff(Y[32:113])))]; ox[32:113]=np.interp(d*D0[-1],D0,X[32:113]); oy[32:113]=np.interp(d*D0[-1],D0,Y[32:113])
        return ox*(1-w)+t[0]*w, oy*(1-w)+t[1]*w
    def full(s,i):
        x,y=s.section(i); q=s.q; X=s.x[i]
        back=x[0]-np.linspace(1,0,NB,endpoint=False)[:]**1.6*46; yb=bil(q['eta'],q,X,np.clip(back+ (s.zc[i]-s.zd[i])*0,q['z0'],-14)); w=smooth(1-(x[0]-back)/5); yb=yb*(1-w)+y[0]*w
        fr=x[-1]+np.linspace(0,1,NF+1)[1:]**1.6*50; yf=bil(q['eta'],q,X,np.clip(fr,q['z0'],-14)); w=smooth(1-(fr-x[-1])/6); yf=yf*(1-w)+y[-1]*w
        return np.r_[back,x,fr],np.r_[yb,y,yf]
def inner(x,y):
    """From the lip's tip round the roof and down the wall to the place under the tip."""
    xs,ys=x[64:113],y[64:113]; k=np.argmin(np.where(np.arange(49)>26,abs(xs-xs[0]),9)); return np.c_[xs[:k+1],ys[:k+1]]
def resample(P,n):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; e=np.linspace(0,d[-1],n); return np.c_[np.interp(e,d,P[:,0]),np.interp(e,d,P[:,1])]
if __name__=='__main__':
    q=load('b2L',3,87.4); T=Tube(q,Run()); print('front',q['front'],'V',round(q['V'],2),'c',round(q['c'],2),'Hb',round(T.Hb,2),'T',round(T.T,2),'landing',round(T.land,2),'m behind; crest line',[(round(a),round(T.zd[np.argmin(abs(T.a-a))],1),round(T.h[np.argmin(abs(T.a-a))],2),round(T.H[np.argmin(abs(T.a-a))],2),round(T.low[np.argmin(abs(T.a-a))],2)) for a in (24,16,8,4,0,-3,-6,-9,-12,-16,-24)])
    from PIL import Image,ImageDraw
    A=[12,8,4,2,1,0,-1,-2,-3,-4,-5,-6,T.land+.1,-8]; im=Image.new('RGB',(2200,1000),'white'); d=ImageDraw.Draw(im)
    for n,a in enumerate(A):
        i=int(np.argmin(abs(T.a-a))); x,y=T.full(i); ox=(n%7)*314+90; oy=(n//7)*480+300; s=70; P=[(ox+(u-T.zd[i])*s,oy-v*s) for u,v in zip(x,y)]; d.line([p for p in P if (n%7)*314<p[0]<(n%7)*314+310],fill=(0,80,140),width=2); d.text(((n%7)*314+5,(n//7)*480+5),f'a {a:.1f} m, h {T.h[i]:.2f}, tau {T.tau[i]:.2f}',fill='black')
    im.save(D+'../out/_sections.png')
