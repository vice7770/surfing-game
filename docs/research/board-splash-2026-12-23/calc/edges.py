# Where the bright edges and the hollow's sides are, over time: do they meet, or run apart while the middle comes up?
import json,math
src=open('groove2.py').read(); exec(src[:src.index("E=float(")])
def show(name,V,eta,w):
    r=run(eta,w); L=[]
    for t,e in r[:10]:
        im=N//2; a=max(range(im,im+100),key=lambda i:e[i]); deep=min(e[im-60:im+61]); 
        side=next((abs(xs[i]) for i in range(im+90,im-1,-1) if e[i]<-.01 and xs[i]<.9),0)
        L.append(f"{V*t:.1f}m mid {100*e[im]:.0f} deepest {100*deep:.0f} hollow to {100*side:.0f} crest {100*e[a]:.0f} at {100*xs[a]:.0f}")
    print(name,'|','; '.join(L))
for V,d,tr in [(5,.21,12.2),(8,.08,6.7),(9,.057,5.6),(12,.017,2.5)]:
    e,w=straight(V,d,tr,.19); show(f'V{V}',V,e,[.5*v for v in w])
