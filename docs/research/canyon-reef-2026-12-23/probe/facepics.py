# facepics.py <out prefix> <try json> <index of the surface> <title>: the steep face laid on the game's own sea: sections at 0, 2, 4 and 8 m ahead of the white beside the owner's still, and the wave from the beach and along it, today's face beside
import sys,json,os,numpy as np
from PIL import Image, ImageDraw, ImageFont
F=lambda n:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',n); S=json.load(open(sys.argv[2]))['surfaces'][int(sys.argv[3])]; pre=sys.argv[1]; title=sys.argv[4]
D=os.environ.get('STILLS','.')+'/'
hexc=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)],float); X=np.array(S['x']); way=S['way']; fr=S['front']; N0,N1,N2=24,90,30
def sect(a,k='P'): x=fr+way*a; j=int(np.argmin(abs(X-x))); return np.array(S[k][j])
def sections(W,H):
    im=Image.new('RGB',(W,H),(247,248,249)); d=ImageDraw.Draw(im); o=np.array(S['own'][int(np.argmin(abs(X-fr-way*14)))]); base=sect(0); zc0=base[N0][0]; ys=[p[1] for a in (0,2,4,8) for p in sect(a)[N0:N0+N1]]; lo=min(ys); hi=max(ys); sc=W/14.0; ox=3.0*sc; oy=H-52
    for m in range(-3,12): d.line((ox+m*sc,oy,ox+m*sc,oy+6),fill=(120,120,120)); d.text((ox+m*sc-5,oy+8),str(m),fill=(90,90,90),font=F(15))
    for h in np.arange(0,hi-lo+.3,.5): d.line((0,oy-h*sc,W,oy-h*sc),fill=(224,228,232)); d.text((6,oy-h*sc-18),f'{h:.1f} m',fill=(130,130,130),font=F(14))
    y0=14
    for a,c in ((8,(110,170,185)),(4,(40,140,170)),(2,(20,100,150)),(0,(205,60,40))):
        P=sect(a); O=sect(a,'own'); 
        if a==0: d.line([(ox+(p[0]-O[N0][0])*sc,oy-(p[1]-lo)*sc) for p in O],fill=(170,176,182),width=2)
        P=P.copy(); d.line([(ox+(p[0]-O[N0][0])*sc,oy-(p[1]-lo)*sc) for p in P],fill=c,width=4)
        f=P[N0:N0+N1]; H0=f[0][1]-f[-1][1]; q=(f[:,1]-f[-1][1])/H0; at=lambda v:np.interp(-v,-q,f[:,0]); an=lambda u,v:np.degrees(np.arctan2(H0*(v-u),at(u)-at(v)))
        d.text((W-560,{0:14,2:38,4:62,8:86}[a]),f"{a} m ahead of the white: {an(.05,.33):.0f} / {an(.33,.66):.0f} / {an(.66,.95):.0f} degrees, foot {at(.05)-f[0][0]:.1f} m out",fill=c,font=F(16))
    d.text((W-560,110),'grey: the sea\'s own face beside the white',fill=(130,136,142),font=F(16)); d.text((10,H-24),'metres toward the beach from the sea\'s own crest; the same scale up and along; angles of the low, middle and top third',fill=(90,90,90),font=F(14)); return im
def grid(k):
    P=np.array(S[k]); xs=np.arange(max(X[0],fr-30),min(X[-1],fr+30)-.01,.09); i=np.clip(((xs-X[0])/.5).astype(int),0,len(X)-2); f=((xs-X[0])/.5-i)[:,None,None]; Q=P[i]*(1-f)+P[i+1]*f
    ii=np.concatenate([np.linspace(0,N0-1,12),np.linspace(N0,N0+N1-1,110),np.linspace(N0+N1,N0+N1+N2-1,16)]); a=np.clip(ii.astype(int),0,Q.shape[1]-2); g=(ii-a)[None,:,None]; return xs,Q[:,a]*(1-g)+Q[:,a+1]*g
def render(W,H,cam,look,fov,k,label,board):
    xs,Q=grid(k); ns,nu,_=Q.shape; rng=np.random.default_rng(5); no=lambda c:np.array(Image.fromarray((rng.random((max(2,int(ns/c)),max(2,int(nu/c))))*255).astype('uint8')).resize((nu,ns),Image.BICUBIC),float)/255-.5; N=no(7)*.5+no(3.2)*.42+no(1.6)*.22
    Y=Q[...,1].copy(); Z=Q[...,0].copy(); V0=np.stack([np.repeat(xs[:,None],nu,1),Y,Z],-1); foam=np.zeros((ns,nu)); nn=np.cross(np.gradient(V0,axis=1),np.gradient(V0,axis=0)); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)+1e-9; nn*=np.where(nn[...,1:2]<0,-1,1)
    for i,x in enumerate(xs):
        a=-(x-fr)*way
        if a<-0.15: continue
        f=slice(12,122); top=Y[i,12]; low=Y[i,121]; reach=np.interp(a,[-.15,0,1,2,3,4],[0,.06,.48,.75,.9,1.02]); lev=(top-Y[i])/(top-low); u=np.arange(nu); on=np.clip((reach-lev+.22*N[i])/.06,0,1); on=np.where(u<12,np.clip((u-7)/3,0,1),on); far=np.clip(1-(Z[i]-Z[i,121]-.4)/.8,0,1); foam[i]=on*far; b=on*far*np.interp(a,[0,.6,3],[.10,.24,.38])*(1+1.5*N[i]); Z[i]+=nn[i,:,2]*b; Y[i]+=nn[i,:,1]*b
    V=np.stack([np.repeat(xs[:,None],nu,1),Y,Z],-1); n=np.cross(np.gradient(V,axis=1),np.gradient(V,axis=0)); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n*=np.where((n*nn).sum(-1,keepdims=True)<0,-1,1)
    j=int(np.argmin(abs(xs-fr))); O=np.array([fr,Y[j,121],Q[j,12,0]]); cam=O+np.array(cam,float); look=O+np.array(look,float); f=look-cam; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); up=np.cross(r,f); fp=W/2/np.tan(np.radians(fov/2)); d=V-cam; z=d@f; p=np.stack([W/2+fp*(d@r)/np.maximum(z,.1),H/2-fp*(d@up)/np.maximum(z,.1)],-1); vw=-d/np.linalg.norm(d,axis=-1,keepdims=True); c=(n*vw).sum(-1); Fr=.02+.98*(1-np.clip(abs(c),0,1))**5; ru=np.clip(2*c*n[...,1]-vw[...,1]+.05*no(1.2),0,1)[...,None]; sky=hexc('#8fa0b0')*(1-ru)+hexc('#c3cad4')*ru
    lo=Y[:,121:122]; hh=np.maximum(.3,Y[:,12:13]-lo); q=np.clip((Y-lo)/hh,0,1)[...,None]; body=hexc('#0b5a72')*(1-q)+hexc('#0a7f92')*q; thin=np.clip((q-.72)/.28,0,1)*np.clip((1-n[...,1:2])*1.4,0,1); body=body*(1-.45*thin)+hexc('#4fb3bd')*.45*thin; col=body*(1-Fr[...,None])*(.78+.3*np.clip(n@np.array([-.3,.8,.52]),0,1))[...,None]+sky*Fr[...,None]; wh=hexc('#eef1f4')*(.70+.32*np.clip(n@np.array([-.3,.8,.52]),0,1)+.22*N)[...,None]; col=col*(1-foam[...,None])+wh*foam[...,None]
    im=Image.new('RGB',(W,H),(176,186,198)); D_=ImageDraw.Draw(im); D_.rectangle([0,int(H/2+fp*np.tan(np.arcsin(f[1]))),W,H],fill=(112,134,150)); Qz=.25*(z[:-1,:-1]+z[1:,:-1]+z[:-1,1:]+z[1:,1:]); C=(.25*(col[:-1,:-1]+col[1:,:-1]+col[:-1,1:]+col[1:,1:])).clip(0,255).astype(int)
    for t in np.argsort(-Qz.ravel()):
        i,k2=divmod(t,Qz.shape[1])
        if min(z[i,k2],z[i+1,k2+1])>1: D_.polygon([tuple(p[i,k2]),tuple(p[i+1,k2]),tuple(p[i+1,k2+1]),tuple(p[i,k2+1])],fill=tuple(C[i,k2]))
    if board:
        x=fr+way*2.2; P=sect(2.2) if k=='P' else sect(2.2,'own'); fc=P[N0:N0+N1]; h0=fc[0][1]-fc[-1][1]; m=int(np.argmin(abs((fc[:,1]-fc[-1][1])/h0-.72))); t=fc[max(0,m-3)]-fc[min(N1-1,m+3)]; t/=np.linalg.norm(t); w=np.array([-t[1],t[0]]); w=w if w[0]>0 or w[1]>0 else -w; w=w if w@np.array([1,1])>0 else -w; b0=fc[m]+w*.06; pts=[]
        for sd in (1,-1):
            for v in (np.linspace(0,1,26) if sd>0 else np.linspace(1,0,26)): wd=.25*np.sin(np.pi*min(1,v*.84+.13))**.7; g=b0+t*(v-.35)*1.8+w*.10*max(0,v-.6)**2*4; pts.append([x+sd*wd,g[1],g[0]])
        g=np.array(pts)-cam; zz=g@f; D_.polygon([(W/2+fp*(a@r)/b,H/2-fp*(a@up)/b) for a,b in zip(g,zz)],fill=(236,238,232),outline=(50,60,70))
    im=im.resize((W//2,H//2),Image.LANCZOS); ImageDraw.Draw(im).text((10,8),label,fill=(20,30,40),font=F(16)); return im
P=Image.open(D+'still.jpg').convert('RGB'); h=470; P=P.resize((int(P.width*h/P.height),h)); s=sections(1000,h); I=Image.new('RGB',(1000+8+P.width,h+30),(18,22,28)); I.paste(s,(0,30)); I.paste(P,(1008,30)); ImageDraw.Draw(I).text((8,6),title+' - the face from the side, 0, 2, 4 and 8 m ahead of the white',fill=(230,236,240),font=F(16)); ImageDraw.Draw(I).text((1012,6),'the still',fill=(255,220,120),font=F(16)); I.save(pre+'-side.png')
W,H=1560,800; v=[render(W,H,(way*4.0,1.9,19),(way*3.2,1.0,0),36,k,l,True) for k,l in (('own',"the sea's own face, from the beach; the board is 1.8 m"),('P','with the steep face'))]+[render(W,H,(way*17,1.8,5.6),(0,.95,.6),40,k,l,True) for k,l in (('own','along the wave, as it is'),('P','along the wave, with the steep face'))]
I=Image.new('RGB',(W+8,H+38),(18,22,28)); [I.paste(im,((i%2)*(W//2+8),30+(i//2)*(H//2+8))) for i,im in enumerate(v)]; ImageDraw.Draw(I).text((8,6),title,fill=(230,236,240),font=F(16)); I.save(pre+'-beach.png'); print(pre,I.size,'white at x %.0f, %.0f m out'%(fr,-np.array(S['P'][j_:=int(np.argmin(abs(X-fr)))])[N0][0]))
