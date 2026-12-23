# steepview.py <out.png> <run> <t> <keep>: the game's own sea with the steep face laid on it, from the beach at eye height and along the wave; beside the sea's own face
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from steepen import steep, own
from face import hexc
name,T,keep=sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); out=sys.argv[1]
def surface(on):
    r=steep(name,T,keep); dx=r['dx']; nx=len(r['lines']); z0=r['z0']; eta=r['eta']; rows=eta.shape[0]; fx=r['front']; xs=np.arange(nx)*dx-200; sel=np.where((xs>fx-30)&(xs<fx+60))[0]; info={round((l[0]+fx+200)/dx):l for l in r['lanes']}
    kc=None; P=[]; lanes=sorted(info); zc=[]
    c0=int(round((fx+200)/dx)); e=eta[:,c0]; cz={}
    for way in (1,-1):
        k=None
        for c in (range(c0,sel[-1]+1) if way>0 else range(c0-1,sel[0]-1,-1)):
            if k is None: 
                m=np.where((np.arange(rows)+z0>-215)&(np.arange(rows)+z0<-35))[0]; hit=np.where(r['w'][m,c0]>0.15)[0]; k=m[hit[0]] if way>0 else cz[c0]
            lo=max(3,int(k)-5); k=lo+int(np.argmax(eta[lo:int(k)+6,c])); cz[c]=k
    for c in sel:
        z,h=(r['lines'][c] if on else (np.arange(rows)+z0,eta[:,c])); L=info.get(c); zc=cz[c]+z0+(L[3] if on and L else 0); zf=zc+(max(L[4],1.5)*1.15 if on and L else 9)
        zz=np.concatenate([np.linspace(zc-26,zc-1,40),np.linspace(zc-1,zf,150)[1:],np.linspace(zf,zc+30,60)[1:]])
        if on and L:
            # along the face take points by height, not by place, so that the steep part has its points
            o=np.argsort(z,kind='stable'); zz2=np.interp(zz,z[o],h[o]); d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(zz),np.diff(zz2)*1.0))])
        o=np.argsort(z,kind='stable'); P.append(np.stack([zz,np.interp(zz,z[o],h[o])],1))
    P=np.array(P); X=xs[sel]; xf=np.arange(X[0],X[-1],0.3); i=np.clip(((xf-X[0])/dx).astype(int),0,len(X)-2); f=((xf-X[0])/dx-i)[:,None,None]; Pf=P[i]*(1-f)+P[i+1]*f
    return xf,Pf,fx,cz
def render(W,Ht,cam,look,fov,on,label):
    s,P,fx,cz=surface(on); ns,nu,_=P.shape; rng=np.random.default_rng(3); noise=lambda k:np.array(Image.fromarray((rng.random((max(2,int(ns/k)),max(2,int(nu/k))))*255).astype('uint8')).resize((nu,ns),Image.BICUBIC),float)/255-.5
    N=noise(7)*.5+noise(3)*.3+noise(1.6)*.2; Y=P[...,1].copy(); Z=P[...,0].copy(); X=np.repeat(s[:,None],nu,1); foam=np.zeros((ns,nu))
    for i,v in enumerate(s-fx):
        if v>=0.3 or v<-45: continue
        a=np.argmax(Y[i,25:110])+25; top=Y[i,a]; low=Y[i,a:a+120].min(); H=top-low; reach=np.clip((0.3-v)/4,0,1); f=np.clip((Y[i]-(top-H*reach)+.25*N[i])/.12,0,1)*np.clip((Z[i]-Z[i,a]+1.8)/.6,0,1)*np.clip((5.5-(Z[i]-Z[i,a]))/1,0,1); foam[i]=f; b=f*(.35+.9*N[i])*min(1,(.3-v)/1.2+.25); Z[i]+=.8*b; Y[i]+=.4*b
    V=np.stack([X,Y,Z],-1); n=np.cross(np.gradient(V,axis=1),np.gradient(V,axis=0)); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n*=np.where(n[...,1:2]<0,-1,1); zc=cz[int(round((fx+200)/(400/len(range(int(400/(s[1]-s[0])*0+1))) if False else 1)))] if False else None
    base=np.array([fx,0,np.interp(2.0,[0,1],[0,0])]); a=np.argmin(abs(s-fx)); zcr=Z[a,np.argmax(Y[a,25:110])+25]; O=np.array([fx,0,zcr]); cam=np.array(cam,float)+O; look=np.array(look,float)+O; f=look-cam; f/=np.linalg.norm(f); rr=np.cross(f,[0,1,0]); rr/=np.linalg.norm(rr); u=np.cross(rr,f); fp=W/2/np.tan(np.radians(fov/2))
    d=V-cam; z=d@f; p2=np.stack([W/2+fp*(d@rr)/np.maximum(z,.1),Ht/2-fp*(d@u)/np.maximum(z,.1)],-1); view=-d/np.linalg.norm(d,axis=-1,keepdims=True); c=(n*view).sum(-1); F=.02+.98*(1-np.clip(abs(c),0,1))**5; up=np.clip(2*c*n[...,1]-view[...,1]+.05*noise(1.3),0,1)[...,None]
    sky=hexc('#8fa3b5')*(1-up)+hexc('#c3cbd6')*up; q=np.clip((Y+.4)/2.6,0,1)[...,None]; steepness=np.clip((1-n[...,1])*1.6,0,1)[...,None]; col=(hexc('#0b5f78')*(1-q)+hexc('#0c8a9c')*q)*(1-.35*steepness*q)+hexc('#5fc3c8')*.35*steepness*q; col=(col*(1-F[...,None])*(.8+.28*np.clip(n@np.array([.35,.8,.5]),0,1))[...,None]+sky*F[...,None]); white=hexc('#eef2f5')*(.74+.3*np.clip(n@np.array([.3,.8,.52]),0,1)+.25*N)[...,None]; col=col*(1-foam[...,None])+white*foam[...,None]
    im=Image.new('RGB',(W,Ht),(172,184,198)); D=ImageDraw.Draw(im); D.rectangle([0,int(Ht/2+fp*np.tan(np.arcsin(f[1]))),W,Ht],fill=(112,136,152)); Qz=.25*(z[:-1,:-1]+z[1:,:-1]+z[:-1,1:]+z[1:,1:]); C=(.25*(col[:-1,:-1]+col[1:,:-1]+col[:-1,1:]+col[1:,1:])).clip(0,255).astype(int)
    for k in np.argsort(-Qz.ravel()):
        i,j=divmod(k,Qz.shape[1])
        if min(z[i,j],z[i+1,j+1])>1: D.polygon([tuple(p2[i,j]),tuple(p2[i+1,j]),tuple(p2[i+1,j+1]),tuple(p2[i,j+1])],fill=tuple(C[i,j]))
    im=im.resize((W//2,Ht//2),Image.LANCZOS); ImageDraw.Draw(im).text((10,8),label,fill=(20,30,40),font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',17)); return im
W,H=1640,760; A=[render(W,H,(6,1.8,24),(6,1.0,0),44,o,l) for o,l in ((False,"the game's own sea, Big: the face as it is (19 deg)"),(True,'the same sea with the steep face laid on it'))]; B=[render(W,H,(26,2.2,7),(0,.9,0.5),46,o,l) for o,l in ((False,'along the wave, as it is'),(True,'along the wave, with the steep face'))]
I=Image.new('RGB',(W+6,H+6),(18,22,28)); I.paste(A[0],(0,0)); I.paste(A[1],(W//2+6,0)); I.paste(B[0],(0,H//2+6)); I.paste(B[1],(W//2+6,H//2+6)); I.save(out); print(out,I.size)
