"""lasting.py: the third line of the owner's rule 9, counted over every matched ride of the bench (fellAfterStand null = lasted): today's whole address against the calm (B0ta) and the quick (B0kta) setting, by group."""
import json,os
R='rs/runs/'
def rows(roots,arm,gs,seas):
    D={}
    for g in gs:
        for s in seas:
            for r in roots:
                p=f'{R}{r}/{arm}/{g}/big_s{s}.jsonl'
                if not os.path.exists(p): continue
                d={}
                for l in open(p):
                    if '"summary"' in l:
                        j=json.loads(l)
                        if j['kind']=='summary': d[(g,s,j['wave'],j['script'])]=j.get('fellAfterStand')
                if d: D.update(d); break
    return D
T=('T1','T2','C'); big=range(1,11)
SETS=(('Big, Compress, turns and climbs',T,big,['zall'],['slb']),('Big, steering',('U',),big,['uall'],['slb']),('Big, straight',('S',),big,['st','us'],['slb']),
      ('Big, Crouch',T,range(4,11),['kz','uk','ku2'],['slk']),('Medium',T+('S','U'),(101,103),['slm','sl','nvm','nvusm','nvrm'],['slm']),('Practice',T+('S','U'),(201,202),['slp','sl','nvp','nvusp','nvrp'],['slp']))
for arm in('B0ta','B0kta'):
    tot=[0,0,0,0]; print(arm)
    for nm,gs,seas,z,b in SETS:
        A,B=rows(z,'zero',gs,seas),rows(b,arm,gs,seas); ks=set(A)&set(B); up=lambda x:x is None
        c=(len(ks),sum(up(A[k]) for k in ks),sum(up(A[k]) and not up(B[k]) for k in ks),sum(not up(A[k]) and up(B[k]) for k in ks)); tot=[x+y for x,y in zip(tot,c)]
        print(f'  {nm}: {c[0]} rides, {c[1]} last today, {c[2]} of them fall, {c[3]} more last')
    print('  all:',tot)
