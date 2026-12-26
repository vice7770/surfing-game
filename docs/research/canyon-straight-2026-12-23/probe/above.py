# above.py <out.png> <title> "<run>|<label>|<t1,t2,...>|<x0,z0,x1,angle,top,face,ramp of a reef>|<game: a run read mirrored>" ...: pictures from above, one row a run: height as shades, white where it breaks. Sea at the top, beach at the bottom; the same scale for all.
import sys, struct, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import os; D=os.environ['OUTDIR']+'/'
def frames(name):
    b=open(D+name+'.bin','rb').read(); o=0; out=[]
    while o+16<=len(b):
        t,nx,rows,z0=struct.unpack_from('<fiif',b,o); a=np.frombuffer(b,np.uint8,nx*rows*2,o+16).reshape(rows,nx,2); out.append((t,z0,a)); o+=16+nx*rows*2
    return out
S=2.0
def draw(t,z0,a,zfrom=-240,zto=12):
    rows,nx,_=a.shape; dx=400/nx; eta=(a[...,0].astype(float)-100)/40; w=a[...,1].astype(float); dry=w>=250; w=np.where(dry,0,w/200)
    k0=int(zfrom-z0); k1=int(zto-z0); eta=eta[k0:k1]; w=w[k0:k1]; dry=dry[k0:k1]
    H,W=int((zto-zfrom)*S),int(400*S); iz=np.clip(np.arange(H)/S,0,eta.shape[0]-1).astype(int); ix=np.clip(np.arange(W)/S/dx,0,nx-1).astype(int)
    e=eta[iz][:,ix]; ww=w[iz][:,ix]; dd=dry[iz][:,ix]
    stops=[-1.2,-0.4,0,0.6,1.2,2.2]; cols=[(6,40,66),(10,66,98),(18,92,124),(52,146,168),(116,200,208),(196,240,236)]
    img=np.zeros((H,W,3))
    for c in range(3): img[...,c]=np.interp(e,stops,[q[c] for q in cols])
    m=np.clip(ww*1.6,0,1)[...,None]; img=img*(1-m)+np.array((255,255,255))*m
    img[dd]=(222,199,150)
    return Image.fromarray(img.clip(0,255).astype('uint8'))
if __name__=='__main__':
    out,title=sys.argv[1:3]; font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',17); small=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',14)
    rowsim=[]
    for arg in sys.argv[3:]:
        name,label,ts,*more=arg.split('|'); reef=[float(v) for v in more[0].split(',')] if more and more[0] else None; F=frames(name); ims=[]
        for t in ts.split(','):
            f=min(F,key=lambda q:abs(q[0]-float(t))); im=draw(*f); flip=len(more)>1 and more[1]=='game' # a screen of the game's map, read mirrored: drawn as it lies, the wave running to a surfer's right (left in the picture: sea at the top)
            if reef:
                x0,z0,x1,ang,top,face,ramp=reef; import math; ta=math.tan(math.radians(ang)); P2=lambda x,z:((x+200)*S,(z+240)*S)
                o=Image.new('RGBA',im.size,(0,0,0,0)); q=ImageDraw.Draw(o); e=lambda x:z0+(x-x0)*ta
                q.polygon([P2(x0,e(x0)-face),P2(x1,e(x1)-face),P2(x1+4,e(x1)+top),P2(x0-4,e(x0)+top)],fill=(196,120,60,70),outline=(255,176,90,255))
                q.line([P2(x0,e(x0)),P2(x1,e(x1))],fill=(255,176,90,255),width=2); im.paste(o,(0,0),o)
            if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
            d=ImageDraw.Draw(im); d.text((8,6),f'{f[0]:.0f} s',fill='white',font=font)
            if reef: x,y=P2(x1+(26 if flip else 6),e(x1)-2); d.text((im.width-x if flip else x,y),'reef',fill=(255,176,90),font=small)
            for m in (50,100,150,200): d.line((0,(240-m)*S,10,(240-m)*S),fill='white'); d.text((12,(240-m)*S-8),f'{m} m',fill='white',font=small)
            ims.append(im)
        rowsim.append((label,ims))
    w=ims[0].width; h=ims[0].height; n=max(len(r[1]) for r in rowsim)
    I=Image.new('RGB',(n*(w+6),30+len(rowsim)*(h+28)),(18,22,28)); d=ImageDraw.Draw(I); d.text((8,5),title,fill='white',font=font)
    for r,(label,ims) in enumerate(rowsim):
        y=30+r*(h+28); d.text((8,y+3),label,fill=(255,220,120),font=font)
        for i,im in enumerate(ims): I.paste(im,(i*(w+6),y+26))
    I.save(out); print(out,I.size)
