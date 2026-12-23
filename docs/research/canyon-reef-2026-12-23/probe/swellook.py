# swellook.py <out.png> <run|label|t> ...: the sea as seen from a surfer's eye out in the line-up looking along the beach and out, from the height field (no waves drawn that the solver does not have). Plain shading.
import sys, numpy as np
from above import frames
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',18); ims=[]
W,H=980,330
for arg in sys.argv[2:]:
    name,label,t=arg.split('|'); F=frames(name); f=min(F,key=lambda q:abs(q[0]-float(t))); tt,z0,a=f; eta=(a[...,0].astype(float)-100)/40; w=np.where(a[...,1]>=250,0,a[...,1]/200.0); rows,nx=eta.shape; dx=400/nx
    # camera on the beach side, 6 m up, looking out to sea
    cx,cz,cy=-60.0,-12.0,7.0; yaw=np.radians(8); pitch=np.radians(-3.0); fpx=W/2/np.tan(np.radians(34))
    img=np.zeros((H,W,3)); img[:]=(176,196,210)
    hor=int(H/2+fpx*np.tan(pitch))
    for px in range(W):
        ax=np.arctan((px-W/2)/fpx)+yaw; d=np.arange(3,250,0.35); x=cx+np.sin(ax)*d; z=cz-np.cos(ax)*d; ok=(z>z0+1)&(x>-199)&(x<199); d=d[ok]; x=x[ok]; z=z[ok]
        iz=z-z0; ix=(x+200)/dx-0.5; i0=np.clip(iz.astype(int),0,rows-2); k0=np.clip(ix.astype(int),0,nx-2); fz=iz-i0; fx=np.clip(ix-k0,0,1)
        g=lambda A:(A[i0,k0]*(1-fx)+A[i0,k0+1]*fx)*(1-fz)+(A[i0+1,k0]*(1-fx)+A[i0+1,k0+1]*fx)*fz
        e=g(eta); ww=g(w); s=np.gradient(e,z); sy=H/2-fpx*((e-cy)/(d*np.cos(ax-yaw))-np.tan(pitch)); best=H
        for q in range(len(d)):
            y=int(sy[q])
            if y<best:
                lit=np.clip(0.5+1.6*s[q],0,1); fog=min(1,d[q]/330); c=np.array((14,70,96))*(lit)+np.array((92,150,166))*(1-lit); c=c*(1-min(1,ww[q]*1.5))+np.array((248,250,250))*min(1,ww[q]*1.5); c=c*(1-fog)+np.array((150,178,194))*fog
                img[max(0,y):min(best,H),px]=c; best=max(0,y)
    im=Image.fromarray(img.clip(0,255).astype('uint8')); dr=ImageDraw.Draw(im); dr.text((10,8),label,fill=(20,30,40),font=font); ims.append(im)
n=len(ims); cols=1 if n<4 else 2; rws=(n+cols-1)//cols; I=Image.new('RGB',(cols*(W+6),rws*(H+6)),(18,22,28))
for i,im in enumerate(ims): I.paste(im,((i%cols)*(W+6),(i//cols)*(H+6)))
I.save(out); print(out,I.size)
