# bodyspec.py NAME : the found turns of claude/wall-turn (rides/real.jsonl) as movements for stripride.ts, and what is changed on them one at a time
import json,sys,os,re
T=os.environ['TT']; name=sys.argv[1]; L=[json.loads(l) for l in open(f'{T}/wall/real.jsonl')]; B={}; TOP={}
for n,i in(('G2',27),('N2',29),('N3',31)):
    b=L[i]['spec']['trials']['body']; B[n]={'every':b['every'],**{k:[round(x,4) for x in v] for k,v in b.items() if isinstance(v,list)}}; TOP[n]=float(re.search(r'to the top ([\d.]+)',L[i]['line']).group(1))
# the surfer of entry G as they are 9.30 s after the stand: 8.5 m/s, 23 below the line, 5.7 m before the crest
G=lambda s,ahead,speed=8.5,round=-23: dict(s=s,ahead=ahead,round=round,speed=speed)
def ride(n,lab='',**k): return {'name':f'{n} {lab or "whole"}','set':{'body':{'of':n,**k}},'steps':[{'r2':[1,0,.001]}],'ends':3}
if name=='found':
    S=[G(s,a) for s in(.5,1.5,2.5) for a in(4.5,4.9,5.3,5.7,6.1,6.5)]; P=[ride(n) for n in B]
json.dump({'starts':S,'plans':P,'bodies':B},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),'starts',len(P),'plans',TOP)
