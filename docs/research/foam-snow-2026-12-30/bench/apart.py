# apart.py <files>: how far lit and shaded white lie apart in colour (Lab a,b only), brightest against darkest fifth, by patch
import sys, numpy as np
from PIL import Image
def lab(c):
    c=c/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/np.array([.9505,1,1.089])
    g=np.where(x>.008856,np.cbrt(x),7.787*x+16/116); return np.stack([116*g[:,1]-16,500*(g[:,0]-g[:,1]),200*(g[:,1]-g[:,2])],1)
for p in sys.argv[1:]:
  a=np.asarray(Image.open(p).convert('RGB')).astype(float); s=p.split('/')[-1][:-4].ljust(24)
  for n,(x0,y0,x1,y1) in {'flat':(20,500,330,570),'right':(1150,560,1450,720),'band':(1310,400,1600,480),'all':(0,420,1600,900)}.items():
    c=a[y0:y1,x0:x1].reshape(-1,3); l=c@[.2126,.7152,.0722]; m=(c.max(1)-c.min(1))/np.maximum(1,c.max(1)); lo=110 if 'midday' in p else 85; ok=(l>lo)&(m<.3); c,l=c[ok],l[ok]; q=np.percentile(l,[20,80]); A,B=lab(c[l<=q[0]]).mean(0),lab(c[l>=q[1]]).mean(0)
    s+=' | %s %.1f (dark L%.0f a%.1f b%.1f, light a%.1f b%.1f)'%(n,np.hypot(*(A-B)[1:]),A[0],A[1],A[2],B[1],B[2])
  print(s)
