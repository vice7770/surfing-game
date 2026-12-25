"""strip.py RUN_DIR OUT t0 t1 n : the water's outline at n moments, metres, with the floor."""
import sys,glob,re,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
from interface import read_facets,list_frames
d,out,t0,t1,n=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]); p=dict(l.strip().split('=',1) for l in open(d+'/params.txt')); h=3.11; XF=float(p['XF']); fr=list_frames(d)
b=np.loadtxt(d+'/bed.txt',skiprows=1); bx=(np.arange(len(b))*.02-XF)*h-150
W,H,cols=1000,300,2; rows=(n+1)//2; im=Image.new('RGB',(W*cols,H*rows),'white'); q=ImageDraw.Draw(im); F=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',20); sc=float(sys.argv[6]) if len(sys.argv)>6 else 24
for k,t in enumerate(np.linspace(t0,t1,n)):
    T,f=min(fr,key=lambda a:abs(a[0]-t)); s=read_facets(f); x=(s[...,0]-XF)*h-150; y=s[...,1]*h; mid=(x[:,0]>-160)&(x[:,0]<-30); 
    c=x[mid,0][np.argmax(np.where((x[mid,0]>-150),y[mid,0],-9))] if mid.any() else -95; c=float(sys.argv[7]) if len(sys.argv)>7 else c
    ox,oy=(k%2)*W+W/2,(k//2)*H+H*.86; g=(abs(x[:,0]-c)<W/2/sc); 
    for a in np.where(g)[0]: q.line([(ox+(x[a,0]-c)*sc,oy-y[a,0]*sc),(ox+(x[a,1]-c)*sc,oy-y[a,1]*sc)],fill=(0,70,140),width=2)
    m=abs(bx-c)<W/2/sc; q.line([(ox+(u-c)*sc,oy+v*h*sc) for u,v in zip(bx[m],b[m])],fill=(150,100,40),width=3); q.line([((k%2)*W,oy),((k%2)*W+W,oy)],fill=(210,220,230)); q.text(((k%2)*W+8,(k//2)*H+6),f'{T*.563:.2f} s, crest at z {c:.1f}',font=F,fill='black'); q.rectangle([(k%2)*W,(k//2)*H,(k%2)*W+W-1,(k//2)*H+H-1],outline=(200,200,200))
im.save(out)
