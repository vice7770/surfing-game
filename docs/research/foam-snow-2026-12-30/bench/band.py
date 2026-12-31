# band.py <pictures>: the pile right of the surfer (x 1310-1600, y 400-480): spread, brightest fifth, blue shade; and neighbours over 25 / 12 apart in the pile (the same band)
import sys,numpy as np
from PIL import Image
for p in sys.argv[1:]:
  a=np.asarray(Image.open(p).convert('RGB')).astype(float); L=a@[.2126,.7152,.0722]; c=a[400:480,1310:1600].reshape(-1,3); l=L[400:480,1310:1600].ravel(); q=np.percentile(l,[10,20,80,90]); d=c[l<=q[1]].mean(0)
  s=L[400:480,1310:1600]; ok=s>110; n=np.abs(np.diff(s,axis=1))[ok[:,1:]&ok[:,:-1]]; print(p.split('/')[-1][:34].ljust(34),'mean %.1f spread %.1f topfifth %.1f b/r dark %.2f | over 25: %.1f%%, over 12: %.1f%%'%(l.mean(),q[3]-q[0],q[2],d[2]/d[0],100*(n>25).mean(),100*(n>12).mean()))
