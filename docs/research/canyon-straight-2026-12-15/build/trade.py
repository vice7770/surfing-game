# trade.py label=rows ... : the trade on the side the owner rode (the start peak's -x arm) and on the far peak's +x arm, one row a run
import sys,statistics as st
from read import summary,PEAKS,load,follow
def arm_end(f,peak,off,bands=((-105,-85),(-85,-65))):
    cfg,rows,ons,step=load(f); xs=cfg['xs']; P=PEAKS[peak]
    i0=min(range(len(xs)),key=lambda i:abs(xs[i]-P['tip'])); j=min(range(len(xs)),key=lambda i:abs(xs[i]-(P['tip']+off)))
    out=[]
    for lo,hi in bands:
        v=[]
        for r in rows:
            for c in r['cols'][i0]:
                if c[1]<0.7 or not lo<=c[0]<hi: continue
                L=follow(xs,r,i0,c)
                if j in L: v.append(L[j][0]-c[0])
        out.append(st.median(v) if len(v)>=3 else float('nan'))
    return out
f1=lambda v,n=1:('%.*f'%(n,v)) if isinstance(v,(int,float)) and v==v else '–'
if __name__=="__main__":
    print('| Bed | Sea | Start peak: its −x end ahead at 90 / 70 / 50 m out, m | Its −x arm’s end ahead of the tip at 95 / 75 m out, m | Line tilt, ° | Starts at the tip | White along the −x arm / the +x arm, m/s | Over 60 m in 1 s | Height at the peak, m | Far peak: its +x end ahead at 90 / 70 / 50 m, m | Line tilt, ° | Starts at the tip | White −x / +x, m/s | Height at the peak, m |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for a in sys.argv[1:]:
        label,f=a.split('=',1)
        S,_=summary(f,'start',PEAKS['start']); F,_=summary(f,'far',PEAKS['far']); e=arm_end(f,'start',-58)
        print('| %s | %s, seed %d | %s / %s / %s | %s / %s | %s | %d of %d | %s / %s | %d of %d | %s | %s / %s / %s | %s | %d of %d | %s / %s | %s |'%(label,S['swell'].capitalize(),S['seed'],f1(S['lead90']),f1(S['lead70']),f1(S['lead50']),f1(e[0]),f1(e[1]),f1(S['L1_tilt']),S['start15'],S['broke'],f1(S['speed_m']),f1(S['speed_p']),S['wide60'],S['broke'],f1(S['Hpeak'],2),f1(F['lead90']),f1(F['lead70']),f1(F['lead50']),f1(F['L1_tilt']),F['start15'],F['broke'],f1(F['speed_m']),f1(F['speed_p']),f1(F['Hpeak'],2)))
