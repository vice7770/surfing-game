# bend.py <recording> ...: how far the crest runs ahead (toward the beach) at the reef's corner, wave by wave, of the sea's own water (without the game's steep wall)
# the line of a wave = at each column the place of its highest water; lead(x) = place minus the straight line through x-25 and x+25 (each the middle of 3 columns)
import sys,json,numpy as np
def load(R):
    J=json.load(open(R+'.json')); W=len(J['xs']); D=J['depthCount']; T=len(J['times']); raw=np.fromfile(R+'.bin',dtype=np.uint8).reshape(T,W*D*3)
    return J,raw[:,:W*D*2].copy().view(np.int16).reshape(T,W,D)*0.0002,raw[:,W*D*2:].reshape(T,W,D)/250.
for R in sys.argv[1:]:
    J,H,B=load(R); xs=np.array(J['xs'],float); t=np.array(J['times']); z0=J['z0']; c=J['xs'].index(105); start=J['start']['z']; Hs=J['height']
    h=H[:,c,int(round(start-z0))]; pass_=[i for i in range(5,len(h)-5) if h[i]==h[i-5:i+6].max() and h[i]-h[max(0,i-25):i].min()>0.6*Hs]
    print(R.split('/')[-1],'good waves',len(pass_)); out=[]
    for i0 in pass_:
        z=np.full(len(xs),start+0.); best=[]
        for k in range(0,75):                       # 15 s
            i=i0+k
            if i>=len(t): break
            for w in range(len(xs)):
                a=int(round(z[w]-z0))-3; b=a+9 if k else a+12; a=max(0,a); col=H[i,w,a:b]
                if len(col)==0: continue
                j=int(np.argmax(col)); f=0.
                if 0<j<len(col)-1:
                    d=col[j-1]-2*col[j]+col[j+1]; f=0.5*(col[j-1]-col[j+1])/d if d<0 else 0.
                z[w]=a+z0+j+f
            lead=np.full(len(xs),np.nan)
            for w in range(6,len(xs)-6): lead[w]=np.median(z[w-1:w+2])-0.5*(np.median(z[w-6:w-3])+np.median(z[w+4:w+7]))
            s=(xs>=-40)&(xs<=90); q=np.nanargmax(np.where(s,lead,np.nan)); hh=[H[i,w,max(0,int(round(z[w]-z0)))] for w in range(len(xs))]
            best.append((lead[q],k*0.2,xs[q],z[q],hh[q],float(np.median([hh[w] for w in range(len(xs)) if xs[w]<=-50]))))
        if not best: continue
        m=max(best); first=next((b for b in best if b[0]>=2),None); out.append(m[0])
        print(f'  wave at {t[i0]:5.1f} s: most {m[0]:.1f} m ahead, {m[1]:.1f} s after it passed you, at x {m[2]:.0f} z {m[3]:.0f}, top there {m[4]:.1f} m, on the even floor {m[5]:.1f}'+(f' | 2 m from {first[1]:.1f} s on, at x {first[2]:.0f}' if first else ' | never 2 m'))
    print(f'  middle {np.median(out):.1f} m, least {min(out):.1f}, most {max(out):.1f}')
