"""sheet3.py C_RUN 'LINE UNDER C' : the owner's sheet. Three reefs, the wave at the same moment of the lip's fall, one scale, from the fine runs' own outlines; the folded surfer at true
size at the best place in the hollow, red where the water touches."""
import sys,os,json; H_=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H_,H_+'/../run/shim',H_+'/../run/analysis']
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from interface import read_facets,list_frames
import place as p
R=H_+'/../run/'; h=3.11; TS=np.sqrt(h/9.81); V=float(os.environ.get('PACE','7.7')); BEFORE=float(os.environ.get('BEFORE','.3')); Q=2
parts=json.load(open(p.D+'tuck.json')); PTS=[np.array(k['points']).reshape(-1,3) for k in parts]; TRI=[np.array(k['faces']).reshape(-1,3) for k in parts]
def wet(w,A,E):
    """in the water: an odd number of surfaces above the point. The outline is made of pieces with hair-fine gaps between them, so five neighbouring columns vote"""
    n=0; y=w[:,1:]
    for o in (-.011,-.005,0,.005,.011): x=w[:,:1]+o; c=(A[:,0]>x)!=(E[:,0]>x); yy=A[:,1]+(x-A[:,0])*(E[:,1]-A[:,1])/np.where(abs(E[:,0]-A[:,0])<1e-9,1e-9,E[:,0]-A[:,0]); n=n+(c&(yy>y)).sum(1)%2
    return n>=3
class Raw:
    def __init__(s,n):
        s.d=R+'runs/'+n; q=dict(l.strip().split('=',1) for l in open(s.d+'/params.txt')); s.XF=float(q['XF']); s.fr=list_frames(s.d); s.land=json.load(open(s.d+'_plunge.json'))['t_touchdown']; s.t0=s.land-BEFORE/TS; s.c={}
        b=np.loadtxt(s.d+'/bed.txt',skiprows=1); s.bx=(np.arange(len(b))*.02-s.XF)*h-150; s.by=-b*h; m=s.at(0); i=np.argmax(np.where((m[...,0]<-55)&(m[...,0]>-100),m[...,1],-9).max(1)); s.crest=m[i,0].copy()
        q=m[(m[:,0,0]>s.crest[0]+3)&(m[:,0,0]<s.crest[0]+9)]; s.low=q[...,1].min()
    def at(s,dt):
        k=min(range(len(s.fr)),key=lambda i:abs(s.fr[i][0]-s.t0-dt/TS))
        if k not in s.c: a=read_facets(s.fr[k][1]); x=(a[...,0]-s.XF)*h-150; m=(x[:,0]>-105)&(x[:,0]<-50); s.c[k]=np.stack([x[m],a[m][...,1]*h],-1)
        return s.c[k]
    def gap(s,W):   # W: along the wave, up, across (m); distance to the water, negative inside it
        out=np.empty(len(W)); b=np.round(W[:,0]/V/.014).astype(int)
        for u in np.unique(b):
            k=b==u; g=s.at(u*.014); w=W[k][:,[2,1]]; g=g[(g[:,0,0]>w[:,0].min()-1.2)&(g[:,0,0]<w[:,0].max()+1.2)]; A,E=g[:,0],g[:,1]; d=E-A; t=np.clip(((w[:,None]-A)*d).sum(2)/((d**2).sum(1)+1e-12),0,1); D=np.sqrt((((A+t[...,None]*d)-w[:,None])**2).sum(2)).min(1)
            out[k]=np.where(wet(w,A,E),-D,D)
        return out
def under(r):
    """the face under the lip, from the back of the hollow down: the last water met going up from the reef, and the lip's tip"""
    g=r.at(0); c=r.crest[0]; xs=np.arange(c-.5,c+4,.04); f=[]
    for x in xs:
        m=(g[:,0,0]>x)!=(g[:,1,0]>x); s_=g[m]; y=s_[:,0,1]+(x-s_[:,0,0])*(s_[:,1,1]-s_[:,0,1])/(s_[:,1,0]-s_[:,0,0]+1e-12); f.append((x,np.sort(y)))
    over=[(x,y) for x,y in f if len(y)>=3 and y[-1]-y[0]>.25]; return f,(over[0][0],over[-1][0]) if over else None
def best(r):
    P=np.concatenate(PTS)[::60]; up=P[:,1]>.35; leg=(P[:,1]>.18)&~up; f,o=under(r); print('  hollow open from',None if o is None else np.round(np.array(o)-r.crest[0],2),'m ahead of the crest'); tip=o[1] if o else r.crest[0]+1; B=None
    for x,y in f:
        if x>tip+.5: break
        if o and x<o[0]: continue
        for yaw in (.2,.45):
            for roll in (0,.15,.3,.5):
                M=p.rot(yaw,roll,0); at=np.array([0,y[0]+.05,x]); W=P@M.T+at
                if np.median(W[up,2])>tip-.1: continue
                g=min(r.gap(W[up]).min(),r.gap(W[leg]).min()+.15)
                if B is None or g>B[0]: B=(g,M,at,np.degrees(yaw),np.degrees(roll))
    print('  room at the best place',round(B[0]*100),'cm; yaw, tilt',np.round(B[3:],0)); return B
def place_(n,least=-10):
    """the free test's best place at this moment (rawfit.py), as a turn and a point beside the crest; where there is no hollow, as near under the lip as the lip allows"""
    import rawfit as rf; H=rf.Hollow(n); H.r=Raw(n); tau=H.T-BEFORE; rf.LEAST=least; R=rf.fit(H,rf.FULL,rf.FULL,tau,.1); c=H.r.crest; F,tip=H.floor(tau); print('  ',n,'seconds after upright',round(tau,2),'room',None if R is None else round(R[0]*100,1),'cm, turn, tilt',None if R is None else np.round(np.degrees(R[1:3])),'tip',tip)
    M=p.rot(R[1],R[2],0); return M,np.array([0,np.interp(R[3],[f[0] for f in F],[f[1] for f in F])+.05+H.r.low,R[3]+c[0]]),.1
if __name__=='__main__':
    F=lambda n,b=0: ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',int(n*Q),index=0 if b else 5); ink=(24,38,48); soft=(92,108,118); sky=(238,242,244); sea=(66,146,190); deep=(20,92,134); rock=(150,126,98); red=(214,24,24)
    run=[('f22_p2_L12','Your reef today','0.9 x 0.2 m inside. No surfer fits. 0 of 10 big waves.'),('b31_p2_L12','Deep water up to the reef’s edge','1.5 x 0.6 m inside. Fits only leaning in. 2 of 10 big waves.'),(sys.argv[1],'The same, with less water over the reef',sys.argv[2])]
    PW,GAP,X0=568,18,30; SC=PW/4.9; TOP,PH=150,int(4.45*SC); SH=118; W=1800; HH=TOP+PH+SH+134; im=Image.new('RGB',(W*Q,HH*Q),(250,250,248)); d=ImageDraw.Draw(im)
    T=lambda x,y,s,n,b=0,c=ink,a='la': d.text((x*Q,y*Q),s,font=F(n,b),fill=c,anchor=a)
    T(X0,20,'What the reef needs for a tube',38,1); T(X0,74,f'Waves about 2 m high from the side, {BEFORE:.1f} seconds before the lip lands. Worked out by computer; not a picture from the game. The surfer is at true size and red where water touches.',20,0,soft)
    for k,(n,title,line) in enumerate(run):
        r=Raw(n); print(n,'crest over the low',round(r.crest[1]-r.low,2)); x0=X0+k*(PW+GAP); T(x0+2,TOP-36,title,25,1)
        box=Image.new('RGB',(PW*Q,PH*Q),sky); e=ImageDraw.Draw(box); cx=r.crest[0]-1.55; y0=PH-2.05*SC; px=lambda x:(x-cx)*SC*Q; py=lambda y:(y0-y*SC)*Q
        # water: columns of the plain blue between the reef and the outline, by the crossings of the outline
        g=r.at(0); mask=np.zeros((PH*Q,PW*Q),bool); ys=(y0*Q-np.arange(PH*Q)-.5)/(SC*Q)
        for c in range(PW*Q):
            x=cx+(c+.5)/(SC*Q)
            for o_ in (0,.004,-.004,.008,-.008,.013,-.013):
                if ((g[:,0,0]>x+o_)!=(g[:,1,0]>x+o_)).sum()%2==1: x+=o_; break
            m=(g[:,0,0]>x)!=(g[:,1,0]>x); s_=g[m]; y=np.sort(s_[:,0,1]+(x-s_[:,0,0])*(s_[:,1,1]-s_[:,0,1])/(s_[:,1,0]-s_[:,0,0]+1e-12)); mask[:,c]=((y[None,:]>ys[:,None]).sum(1)%2)==1
        n_=mask.astype(int); n_=sum(np.roll(n_,o_,1) for o_ in range(-4,5)); mask[:,5:-5]=n_[:,5:-5]>=5   # a column that met a hair-fine gap follows its neighbours
        a=np.array(box); a[mask]=sea; bed=np.interp(cx+(np.arange(PW*Q)+.5)/(SC*Q),r.bx,r.by); a[ys[:,None]<bed[None,:]]=rock; box=Image.fromarray(a); e=ImageDraw.Draw(box)
        for s_ in g:
            if abs(s_[0,0]-cx-2.4)<3: e.line([(px(s_[0,0]),py(s_[0,1])),(px(s_[1,0]),py(s_[1,1]))],fill=deep,width=3*Q)
        for x in np.arange(0,PW,14): e.line([(x*Q,py(0)),((x+7)*Q,py(0))],fill=(255,255,255),width=Q)
        B=place_(n,0 if k==2 else -10); M,at,sl_=B; import rawfit as rf; HG=rf.Hollow(n); nose=M[:,2]; faces=[]
        b=np.array([[u*w/2,ro+(th if dk else 0)-p.com['y'],z-p.com['z']] for z,w,ro,th in p.b['rows'] for u in (-1,-.5,0,.5,1) for dk in (0,1)])@M.T+at; mid=b[abs((b-at)@nose)<.12]; c=mid.mean(0); an=np.argsort(np.arctan2(mid[:,1]-c[1],mid[:,2]-c[2])); hull=mid[an]; e.polygon([(px(v[2]),py(v[1])) for v in hull],fill=(236,232,220),outline=ink)
        for q,(Z,t) in zip(parts,zip(PTS,TRI)):
            W_=Z@M.T+at; g_=HG.gap(W_-np.array([0,r.low,r.crest[0]]),HG.T-BEFORE,sl_); W_[:,2]+=sl_*W_[:,0]; n_=np.cross(W_[t[:,1]]-W_[t[:,0]],W_[t[:,2]]-W_[t[:,0]]); n_/=np.linalg.norm(n_,axis=1)[:,None]+1e-12; col=np.array((40,44,52) if 'wear' in q['name'] else (52,34,24) if ('twist' in q['name'] or 'brow' in q['name'] or 'lash' in q['name']) else (196,138,104)); L=.62+.38*np.clip(abs(n_@np.array([-.75,.6,.28])),0,1); hit=g_[t].min(1)<0
            for i in range(len(t)): faces.append((W_[t[i],0].mean(),[(px(v[2]),py(v[1])) for v in W_[t[i]]],tuple(int(z) for z in (np.array(red) if hit[i] else col)*L[i])))
        for _,P_,c in sorted(faces,key=lambda v:v[0],reverse=os.environ.get('SEEN','-')=='+'): e.polygon(P_,fill=c)
        xd=cx+4.35; yb=float(np.interp(xd,r.bx,r.by)); xt=r.crest[0]-.9; yt=float(np.interp(xt,r.bx,r.by)); e.line([(px(xt),py(0)),(px(xt),py(yt))],fill='white',width=2*Q)
        for y,sg in ((0,1),(yt,-1)): e.polygon([(px(xt),py(y)),(px(xt)-6*Q,py(y)+sg*11*Q),(px(xt)+6*Q,py(y)+sg*11*Q)],fill='white')
        e.text((px(xt)+12*Q,py(yt/2)),f'{-yt:.1f} m of water\nover the reef',font=F(19,1),fill='white',anchor='lm',spacing=2*Q); e.line([((PW-22)*Q-SC*Q,22*Q),((PW-22)*Q,22*Q)],fill=ink,width=3*Q); e.text(((PW-22)*Q-SC*Q/2,30*Q),'1 m',font=F(17),fill=ink,anchor='ma')
        im.paste(box,(x0*Q,TOP*Q)); d=ImageDraw.Draw(im); d.rectangle([x0*Q,TOP*Q,(x0+PW)*Q,(TOP+PH)*Q],outline=(196,204,208),width=Q)
        # the floor from the sea to behind the reef
        y1=TOP+PH+26; zs=np.linspace(-125,-62,PW); f=np.interp(zs,r.bx,r.by); up=17.; d.rectangle([x0*Q,y1*Q,(x0+PW)*Q,(y1+3.9*up)*Q],fill=sea); d.polygon([((x0+i)*Q,(y1-v*up)*Q) for i,v in enumerate(f)]+[((x0+PW)*Q,(y1+3.9*up)*Q),(x0*Q,(y1+3.9*up)*Q)],fill=rock)
        zx=lambda z:x0+(z+125)/63*PW; dep=lambda z:-float(np.interp(z,r.bx,r.by)); T(zx(-111),y1+1.35*up,f'{dep(-99):.1f} m before the reef',17,1,'white','mm'); T(zx(-84.4),y1+.62*up,f'{dep(-79):.1f} m',17,1,'white','mm'); d.rectangle([zx(cx)*Q,(y1-9)*Q,zx(cx+4.9)*Q,(y1+3.9*up)*Q],outline=ink,width=2*Q)
        T(x0+2,TOP+PH+SH+4,line,19.5,1)
    T(X0,HH-78,'Big waves: ten measured in the game, counted by their height. A surfer “fits” when there is room for at least 0.3 seconds. In the second picture they lean 10 degrees into the wave, in the third they stand straight.',17,0,soft); T(X0,HH-48,'The small strips show the sea floor on the wave’s way in, from the sea on the left; heights are drawn twice as large. The black frame is the piece above.',17,0,soft)
    im.resize((W,HH),Image.LANCZOS).save(H_+'/../out/'+os.environ.get('NAME','tube-sheet')+'.png')
