# face.py: the steep face from its numbers alone (no game water): the cross-section at each distance ahead of the foam, and the wave drawn from the beach and from the side. Heights and angles as ordered: 2.4 m, beside the foam 15-35 / 50-75 / 75-85, 2-4 m on 10-25 / 35-55 / 60-80, the sea's own face from 14 m.
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=2.4
# angle (deg) at height fraction q for a distance s ahead of the foam
Q=np.array([0.0,0.06,0.18,0.33,0.5,0.66,0.82,0.94,1.0])
S0=np.array([0,3,6,10,14.0])
A=np.array([[4,14,26,42,60,70,79,82,82],[3,10,19,32,45,56,68,73,73],[3,8,15,24,34,43,52,56,55],[2,7,12,18,24,29,33,34,32],[2,6,10,14,17,20,21,20,18.0]])
def angles(s,q):
    s=np.clip(s,0,14); rows=np.array([np.interp(q,Q,a) for a in A]); w=np.interp(s,S0,np.arange(len(S0))); i=min(int(w),len(S0)-2); f=w-i; f=f*f*(3-2*f) if False else f
    return rows[i]*(1-f)+rows[i+1]*f
def section(s,n=240):
    """y (toward the beach from the crest, m) and height, from the back over the crest down the face to the flat water in front."""
    q=np.linspace(0,1,n)[::-1]; a=np.radians(angles(s,q)); r=0.10 # the crest's rounding, share of the height
    k=np.clip((1-q)/r,0,1); a=a*np.sqrt(np.clip(1-(1-k)**2,0,1)); dh=np.abs(np.diff(q))*H; am=np.maximum(0.5*(a[1:]+a[:-1]),0.03); y=np.concatenate([[0],np.cumsum(dh/np.tan(am))]); h=q*H
    yb=np.linspace(-14,0,60)[:-1]; hb=H*np.exp(-(yb/7.5)**2*1.0)*0.86+H*0.14*np.exp(-(yb/1.2)**2) # back
    front=np.linspace(y[-1],y[-1]+16,70)[1:]; hf=0*front
    return np.concatenate([yb,y,front]),np.concatenate([hb,h,hf])
def mesh():
    s=np.concatenate([np.linspace(-9,0,46)[:-1],np.linspace(0,16,130),np.linspace(16,40,40)[1:]]); P=[]
    for v in s:
        y,h=section(max(v,0)); 
        # even points along the curve
        d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(y),np.diff(h)))]); t=np.concatenate([np.linspace(0,d[59],40)[:-1],np.linspace(d[59],d[298],150)[:-1],np.linspace(d[298],d[-1],50)])
        P.append(np.stack([np.interp(t,d,y),np.interp(t,d,h)],1))
    return s,np.array(P)
def hexc(c): return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
def render(W,Ht,cam,look,fov,name,label,board=True):
    s,P=mesh(); rng=np.random.default_rng(4); ns,nu,_=P.shape
    X=np.repeat(s[:,None],nu,1); Y=P[...,1].copy(); Z=P[...,0].copy()
    foam=np.zeros((ns,nu))
    # the foam behind the breaking point: its lower edge reaches the trough 3 m behind, lumps 20 to 60 cm
    noise=lambda k:np.array(Image.fromarray((rng.random((max(2,int(ns/k)),max(2,int(nu/k))))*255).astype('uint8')).resize((nu,ns),Image.BICUBIC),float)/255-.5
    N=noise(7)*.5+noise(3)*.3+noise(1.6)*.2
    for i,v in enumerate(s):
        if v>=0.35: continue
        reach=np.clip((0.35-v)/3.3,0,1); low=H*(1-reach)
        f=np.clip((Y[i]-low+0.25*N[i])/0.12,0,1)*np.clip((Z[i]+1.6)/0.5,0,1)*np.clip((4.6-Z[i])/0.8,0,1); foam[i]=f
        b=f*(0.42+0.9*N[i])*min(1,(0.35-v)/1.2+0.25); Z[i]+=b*0.9; Y[i]+=b*0.45*(Y[i]>0.05)
    V=np.stack([X,Y,Z],-1); du=np.gradient(V,axis=1); ds=np.gradient(V,axis=0); n=np.cross(du,ds); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n*=np.where(n[...,1:2]<0,-1,1)
    cam=np.array(cam,float); f=np.array(look,float)-cam; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); fp=W/2/np.tan(np.radians(fov/2))
    def proj(p): d=p-cam; z=d@f; return np.stack([W/2+fp*(d@r)/z,Ht/2-fp*(d@u)/z],-1),z
    p2,z=proj(V); view=cam-V; view/=np.linalg.norm(view,axis=-1,keepdims=True); c=np.abs((n*view).sum(-1)); F=0.02+0.98*(1-np.clip(c,0,1))**5
    ripple=noise(1.3)[:,:]*0.05; refl=2*(n*view).sum(-1)[...,None]*n-view; up=np.clip(refl[...,1]+ripple,0,1)
    sky=hexc('#8fa3b5')*(1-up[...,None])+hexc('#c3cbd6')*up[...,None]
    q=np.clip(Y/H,0,1)[...,None]; deep=hexc('#0b5f78')*(1-q)+hexc('#0c8a9c')*q; thin=np.clip((q-0.80)/0.2,0,1)*np.clip(np.interp(s,[0,6,12],[1,.6,.15]),0,1)[:,None,None]; deep=deep*(1-0.55*thin)+hexc('#5fc3c8')*0.55*thin
    lit=(0.80+0.28*np.clip(n@np.array([0.35,0.8,0.5]),0,1))[...,None]; col=(deep*(1-F[...,None])*lit+sky*F[...,None]); col=col*(1-0.12*np.clip(1-q*6,0,1))+hexc('#7c98a8')*0.12*np.clip(1-q*6,0,1)
    white=hexc('#eef2f5')*(0.74+0.30*np.clip(n@np.array([0.3,0.8,0.52]),0,1)+0.25*N)[...,None]; col=col*(1-foam[...,None])+white*foam[...,None]
    im=Image.new('RGB',(W,Ht),(172,184,198)); d=ImageDraw.Draw(im)
    hy=int(Ht/2+fp*np.tan(np.arcsin(f[1]))); d.rectangle([0,hy,W,Ht],fill=(118,140,156))
    Qz=0.25*(z[:-1,:-1]+z[1:,:-1]+z[:-1,1:]+z[1:,1:]); order=np.argsort(-Qz.ravel()); a,b=np.unravel_index(order,Qz.shape); C=(0.25*(col[:-1,:-1]+col[1:,:-1]+col[:-1,1:]+col[1:,1:])).clip(0,255).astype(int)
    for i,j in zip(a,b):
        if Qz[i,j]<0.5: continue
        q4=[tuple(p2[i,j]),tuple(p2[i+1,j]),tuple(p2[i+1,j+1]),tuple(p2[i,j+1])]; d.polygon(q4,fill=tuple(C[i,j]))
    if board:
        # a 1.8 m board standing on the face at its top, 1.6 m ahead of the foam, for scale
        y,h=section(1.6); k=np.argmin(np.where(y>0,abs(h-0.80*H),9)); t=np.array([y[k]-y[k-6],h[k]-h[k-6]]); t/=np.linalg.norm(t); t=-t if t[1]<0 else t; nn=np.array([t[1],-t[0]]); base=np.array([y[k],h[k]])+nn*0.05-t*0.9
        L=1.8; pts=[]; 
        for side in (1,-1):
            for w in (np.linspace(0,1,24) if side>0 else np.linspace(1,0,24)):
                wd=0.25*np.sin(np.pi*min(1,(w*0.86+0.12)))**0.75; q3=base+t*w*L; pts.append([1.6+side*wd+0.25*(w-.5),q3[1],q3[0]+0.06*(2*w-1)**2])
        p,_=proj(np.array(pts)); d.polygon([tuple(v) for v in p],fill=(238,240,236),outline=(60,70,80))
    im=im.resize((W//2,Ht//2),Image.LANCZOS); d=ImageDraw.Draw(im); d.text((10,8),label,fill=(20,30,40),font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',17)); return im
def sections(W,Ht):
    im=Image.new('RGB',(W,Ht),(246,247,248)); d=ImageDraw.Draw(im); font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',16); sc=W/13.5; ox=3.2*sc; oy=Ht-46
    for m in range(-3,11): d.line((ox+m*sc,oy,ox+m*sc,oy+6),fill=(120,120,120)); d.text((ox+m*sc-6,oy+8),str(m),fill=(90,90,90),font=font)
    for h in (0,0.8,1.6,2.4): d.line((0,oy-h*sc,W,oy-h*sc),fill=(222,226,230)); d.text((6,oy-h*sc-18),f'{h} m',fill=(130,130,130),font=font)
    for s,c,l in ((14,(150,160,170),"14 m along: the sea's own face, 21 deg"),(6,(60,150,170),'6 m along'),(3,(20,110,150),'3 m along'),(0,(200,60,40),'beside the foam')):
        y,h=section(s); d.line([(ox+a*sc,oy-b*sc) for a,b in zip(y,h)],fill=c,width=3); k=np.argmin(np.where(y>0,abs(h-0.05*H),9)); 
        d.text((ox+5.4*sc,{0:20,3:42,6:64,14:86}[s]),l+f', foot {y[k]:.1f} m ahead of the crest',fill=c,font=font)
    d.text((10,Ht-22),'metres toward the beach from the crest; same scale up and along',fill=(90,90,90),font=font); return im
if __name__=='__main__':
    out=sys.argv[1]; import os; D=os.environ['STILLS']+'/'
    A1=render(1800,1100,(-1.5,1.7,19),(2.6,1.15,0),34,'','the new steep face from its numbers, from the beach at eye height; board 1.8 m')
    A2=render(1300,1100,(12.5,1.5,5.2),(1.5,1.25,0.6),52,'','along the wave, from the surfer\'s side')
    P=Image.open(D+'still.jpg').transpose(Image.FLIP_LEFT_RIGHT); P=P.resize((int(P.width*550/P.height),550)); q=sections(900,420)
    I=Image.new('RGB',(900+10+P.width,30+550+10+550),(18,22,28)); I.paste(A1,(0,30)); I.paste(P,(910,30)); I.paste(A2,(0,590)); I.paste(q.resize((I.width-660,int(420*(I.width-660)/900))),(660,590)); d=ImageDraw.Draw(I); d.text((914,6),'the still you sent, mirrored so that it runs the way ours does',fill=(255,220,120),font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',16)); I.save(out); print(out,I.size)
    for s in (0,2,4,6,8,12,14):
        y,h=section(s); m=(y>0); g=lambda a,b:np.degrees(np.arctan2(H*(b-a),np.interp(-a*H,-h[m],y[m])-np.interp(-b*H,-h[m],y[m]))); print(f's {s:2d} m: low third {g(0.03,.33):4.0f}, middle {g(.33,.66):4.0f}, top {g(.66,.95):4.0f} deg; foot (5 % of the height) {np.interp(-0.05*H,-h[m],y[m]):.1f} m ahead of the crest')
