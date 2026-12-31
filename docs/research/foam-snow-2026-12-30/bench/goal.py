# goal.py <files>: the study's measure: patch at the left (x 20-330, y 500-570) and the pile's band at the right (x 1310-1600, y 400-480), white pixels only
import sys, numpy as np
from PIL import Image
for p in sys.argv[1:]:
  a=np.asarray(Image.open(p).convert('RGB').resize((1600,900))).astype(float)
  for n,(x0,y0,x1,y1) in {'flat':(20,500,330,570),'pile':(1310,400,1600,480)}.items():
    c=a[y0:y1,x0:x1].reshape(-1,3); l=c@[.2126,.7152,.0722]; s=(c.max(1)-c.min(1))/np.maximum(1,c.max(1)); ok=(l>110)&(s<.3); c=c[ok]; l=l[ok]; q=np.percentile(l,[10,20,80,90])
    d=c[l<=q[1]].mean(0); print(p.split('/')[-1][:34].ljust(34),n,'n',len(l),'mean %.1f p90-p10 %.1f tenths %.1f topfifth %.1f(mean %.1f) b/r darkfifth %.2f'%(l.mean(),q[3]-q[0],l[l>=q[3]].mean()-l[l<=q[0]].mean(),q[2],l[l>=q[2]].mean(),d[2]/d[0]))
