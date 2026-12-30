# m4plan.py OUT SETS HOLDS : Medium 1 / 4 from 15 m further along: the other builder's climbs, the button at the let-go and the throw HOLDS s later, with each set of numbers
import json,sys,os
T=os.environ['NOTES']+'/'; out,sets,holds=sys.argv[1:4]; P={p['name']:p for p in json.load(open(T+'wallglide/second/plans/lw4.json'))}; S=json.load(open(T+'topturn/plans/sets.json')); F={'from':-90,'w.deep':0,'catch':2.4,'most':.44}
def setof(x):
    q={k:v for k,v in {**F,**x}.items() if not k.startswith('h.')}; p={k[2:]:q.pop(k) for k in list(q) if k[:2]=='p.'}; w={k[2:]:q.pop(k) for k in list(q) if k[:2]=='w.'}
    return {'low':-1,'flip':{'drop':3,**q},'wall':{'way':1,**w},'push':p,'turn':{'its':{}}}
Q={}
def need(n):
    if n in Q: return
    p=P[n]
    if p.get('from'): need(p['from']['of'])
    Q[n]=p
for t in ('m4a|2|Crouch|10','m4a|2|Crouch|25','m4a|2|Low|25','m4b|2|Crouch|10','m4b|2|Crouch|25','m4b|3|Crouch|10','m4b|3|Crouch|25','m4b|3|Low|10','m4b|3|Low|25','m4a|3|Low|10','m4a|3|Low|25'):
    need(t+'|turn'); base=P[t+'|snap .35']
    for s in sets.split(','):
        for h in holds.split(','):
            q=json.loads(json.dumps(base)); q['name']=f'{t}|{s}|{h}'; q['steps'][0]['until']={'t':float(h)}
            if s!='0': q['set']=setof(S[s])
            Q[q['name']]=q
json.dump(list(Q.values()),open(out,'w')); print(len(Q)); print(list(Q)[:4]); print(json.dumps(Q['m4b|2|Crouch|10|turn'])[:500])
