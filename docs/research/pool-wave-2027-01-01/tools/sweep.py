# sweep.py <name> <parts> <H> <T> <D,…> <climb,…> <line,…> [onset]: floors for strip.mjs: a level machine floor D, one climb of 1 in so many to the line, a level top of 14 m at the line's depth, a lagoon 0.4 m deeper
import json,sys,os
name,parts,H,T=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]); Ds,cl,li=[[float(v) for v in a.split(',')] for a in sys.argv[5:8]]; onset=float(sys.argv[8]) if len(sys.argv)>8 else 0.35
S=os.path.dirname(os.path.abspath(__file__))+'/'
L=-60; cases=[]
for D in Ds:
    for c in cl:
        for l in li:
            if l>=D: continue
            lag=l+0.4; f=[[-200,D],[L-(D-l)*c,D],[L,l],[L+14,l],[L+14+0.4*12,lag],[max(-lag*8,L+14+0.4*12+1),lag],[20,-2.5]]
            cases.append(dict(name=f'{H:g} m on {D:g}, 1:{c:g} to {l:g}',H=H,T=T,floor=f,zone=60,onset=onset,hold=L,at=[-100,-85,-77,-74,-70,-67,-65,-63.5,-62,-61,-60,-58,-54],waves=12,D=D,climb=c,line=l))
for k in range(parts): json.dump(cases[k::parts],open(S+f'{name}-{k}.json','w'))
print(len(cases))
