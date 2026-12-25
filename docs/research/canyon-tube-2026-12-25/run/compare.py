"""compare.py [floors] : one picture, each run just before its lip lands, same scale; with "floors" the same wave on the four floors."""
import sys,os,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
from interface import read_facets,list_frames
R=os.path.dirname(os.path.abspath(__file__)); h=3.11; W,H,sc=900,430,115
F=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',23); S=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',19)
L=[('f22_p2_L12',"Today's floor, 2.3 m wave, fine cells","breaks at its top on the step first; 0.90 x 0.20 m inside"),('f17_p2_L12',"Today's floor, 1.7 m wave, fine cells","0.43 x 0.20 m inside"),
('e16_scout_L11',"Today's floor, 1.9 m wave, coarse cells","1.02 x 0.53 m"),('e18_scout_L11',"Today's floor, 2.1 m wave, coarse cells","1.41 x 0.57 m"),
('d36_scout_L11',"3.6 m of water in front, 2.2 m wave, coarse cells","1.57 x 0.64 m"),('d44_scout_L11',"4.4 m of water in front, 2.3 m wave, coarse cells","1.68 x 0.68 m")]
if sys.argv[1:]==['floors']: L=[('f22_p2_L12',"Today's reef (fine cells)","2.3 m wave; its top crumbles too early; 0.90 x 0.20 m inside"),('b31_p2_L12',"B: 3.1 m of water up to the step (fine cells)","2.1 m wave; 1.49 x 0.59 m inside"),
('c14_scout_L11',"C: as B, 1.4 m over the reef (coarse cells)","2.0 m wave; 1.69 x 0.61 m"),('d12_scout_L11',"D: as B, 1.2 m over the reef (coarse cells)","1.9 m wave; 1.74 x 0.65 m")]
im=Image.new('RGB',(W*2,H*(len(L)//2)),'white'); q=ImageDraw.Draw(im)
for k,(n,a,b) in enumerate(L):
    d=f'{R}/runs/{n}'; p=dict(l.strip().split('=',1) for l in open(d+'/params.txt')); XF=float(p['XF']); t=json.load(open(d+'_plunge.json'))['pre_touchdown']['t']
    T,f=min(list_frames(d),key=lambda v:abs(v[0]-t)); s=read_facets(f); x=(s[...,0]-XF)*h-150; y=s[...,1]*h; m=(x[:,0]>-120)&(x[:,0]<-55); c=x[m,0][np.argmax(y[m,0])]+1.2
    ox,oy=(k%2)*W+W/2,(k//2)*H+H-70; g=np.where(abs(x-c).max(1)<W/2/sc)[0]
    for i in g: q.line([(ox+(x[i,0]-c)*sc,oy-y[i,0]*sc),(ox+(x[i,1]-c)*sc,oy-y[i,1]*sc)],fill=(0,70,140),width=3)
    q.text(((k%2)*W+14,(k//2)*H+8),a,font=F,fill='black'); q.text(((k%2)*W+14,(k//2)*H+38),b,font=S,fill=(90,90,90)); q.line([((k%2)*W+W-14-sc,(k//2)*H+30),((k%2)*W+W-14,(k//2)*H+30)],fill='black',width=3); q.text(((k%2)*W+W-14-sc+36,(k//2)*H+34),'1 m',font=S,fill='black'); q.rectangle([(k%2)*W,(k//2)*H,(k%2)*W+W-1,(k//2)*H+H-1],outline=(190,190,190))
im.save(R+'/../out/'+('floors' if sys.argv[1:] else 'runs')+'-side-by-side.png')
