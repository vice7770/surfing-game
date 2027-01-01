# step.py <name> <parts> <H> <T> <D> <first climb,…> <shelf,…> <second climb,…> <top,…> <over,…> [onset]: floors with a gentle climb to a shelf and a short steep one onto a shallow top, as the Canyon's reef;
# depths in wave heights; the white may begin `over` m past the edge of the top
import json,sys,os,itertools
S=os.path.dirname(os.path.abspath(__file__))+'/'
name,parts,H,T,D=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]); lists=[[float(v) for v in a.split(',')] for a in sys.argv[6:11]]; onset=float(sys.argv[11]) if len(sys.argv)>11 else 0.35
L=-60; cases=[]
for c1,s,c2,top,over in itertools.product(*lists):
    d,sh,tp=D*H,s*H,top*H; e=L-over; a=e-(sh-tp)*c2; lag=tp+0.5; b=e+14
    f=[[-250,d],[a-(d-sh)*c1,d],[a,sh],[e,tp],[b,tp],[b+6,lag],[max(-lag*8,b+7),lag],[20,-2.5]]
    cases.append(dict(name=f'1:{c1:g} to {s:g}, 1:{c2:g} to {top:g}, +{over:g}',H=H,T=T,floor=f,zone=60,onset=onset,hold=L,at=[-100,-85,-77,-74,-70,-67,-65,-63.5,-62,-61,-60,-58,-54],waves=12,D=D,climb=c1*1e4+s*1e3+c2,line=top*100+over))
for k in range(parts): json.dump(cases[k::parts],open(S+f'{name}-{k}.json','w'))
print(len(cases))
