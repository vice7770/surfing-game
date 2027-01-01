# chance hands for the Snap that always answers, drawn with a fixed seed before the first ride: 150 a wave and draw, two to four pushes of the stick of 0.1 to 1.2 s, a third of the pauses none, the rest up to 0.5 s, sides by chance
# (a push without a pause goes to the other side), full stick or an arrow key, from Low, Crouch and Mid in turn, the first push 0.3 to 1.5 s after the stand. The button: held throughout (0.4), pressed anew with each push,
# 0.3 s before to 0.5 s after it, for 0.08 to 0.7 s (0.45), or left alone (the rest). Draw 1 and draw 2 of 1 January, for Medium (m2) and Big (b2).
# usage: planschance.py FOLDER, which gets chance1-m2.json ... chance2-b2.json for the bench, and chance1-pushes-m2.json ...: each push's side (+1 toward the wave), its step, its begin and its length, s, which `../tools/chance.py` reads
import json,os,random,sys
for draw,s,seed in ((1,'m2',2027010101),(1,'b2',2027010102),(2,'m2',2027010103),(2,'b2',2027010104)):
    R=random.Random(seed); out=[]; rec={}
    for i in range(150):
        stance=('Low','Crouch','Mid')[i%3]; T=R.uniform(.3,1.5); keys=R.random()<.5; m=R.random(); mode='held' if m<.4 else 'each' if m<.85 else 'alone'
        t=T; pushes=[]
        for k in range(R.randint(2,4)):
            n=R.uniform(.1,1.2); side=R.choice((1,-1)); gap=0 if R.random()<1/3 else R.uniform(0,.5)
            if pushes and t-pushes[-1][0]-pushes[-1][1]<.034 and side==pushes[-1][2]: side=-side
            pushes.append([t,n,side]); t+=n+gap
        ev=[]; ramp=.03 if keys else R.uniform(.04,.12)
        for j,(a,n,side) in enumerate(pushes):
            ev.append((a,'stick',[side,0,round(ramp,3)],j))
            if j+1==len(pushes) or pushes[j+1][0]>a+n+.01: ev.append((a+n,'stick',[0,0,round(ramp,3)],None))
        if mode=='held':
            a=max(.05,T-R.uniform(0,.3)); ev+=[(a,'snap',[1,0,.03],None),(pushes[-1][0]+pushes[-1][1]+R.uniform(0,.3),'snap',[0,0,.03],None)]
        if mode=='each':
            pr=[]
            for a,n,side in pushes:
                p=max(.05,a+R.uniform(-.3,.5)); q=p+R.uniform(.08,.7)
                if pr and p<pr[-1][1]+.1:
                    pr[-1][1]=max(pr[-1][0]+.06,p-.1); p=max(p,pr[-1][1]+.1); q=max(q,p+.06)
                pr.append([p,q])
            for p,q in pr: ev+=[(p,'snap',[1,0,.03],None),(q,'snap',[0,0,.03],None)]
        ev.sort(key=lambda e:(e[0])); steps=[]; cur={}
        if stance!='Mid': cur={{'Low':'r2','Crouch':'l2'}[stance]:[1,.05,.1]}
        last=0; where={}
        groups=[]
        for e in ev:
            if groups and e[0]-groups[-1][0]<1/60: groups[-1][1].append(e)
            else: groups.append([e[0],[e]])
        for a,es in groups:
            steps.append({**cur,'until':({'since':round(a,4)})}); cur={}
            for _,nm,go,j in es:
                cur[nm]=go
                if j is not None: where[j]=len(steps)
        steps.append(cur)
        name=f'c{i:03d} {stance} | {mode} {"keys" if keys else "stick"} | {len(pushes)} from {T:.2f}'
        out.append({'name':name,'steps':steps,'trims':True,'ends':99,**({'keys':True} if keys else {})})
        rec[name]=[{'side':p[2],'step':where[j],'begins':round(p[0],3),'lasts':round(p[1],3)} for j,p in enumerate(pushes)]
    for name,what in ((f'chance{draw}-{s}.json',out),(f'chance{draw}-pushes-{s}.json',{'seed':seed,'hands':rec})):
        with open(os.path.join(sys.argv[1],name),'w') as f: json.dump(what,f)
