# j1: the rhythm of the legs out of the first low turn, the hand the owner plays: the stance let go with the nose N below along the wave, the stick over to the other side 0.3 s later, the stance pressed again 0.4 s after that (`again`) or not (`long`); or kept to the end (`kept`). j3: no stick at all, one ride a stance
import json,sys
B=sys.argv[1]; P=[]
for k,leg,full,a,a0 in (('L.75','l2',.75,.3,.1),('L1','l2',1,.5,.1),('R.75','r2',.75,.1,0),('R1','r2',1,.3,0)):
    for n in (-45,-30,-15):
        for w in ('again','long','kept'):
            low={leg:[1,a0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}}
            go={'until':{'t':.3},**({} if w=='kept' else {leg:[0,0,.05]})}
            over=[{'stick':[-1,0,.1],'until':{'t':.4}},{leg:[1,0,.1],'until':{'t':.8}}] if w=='again' else [{'stick':[-1,0,.1],'until':{'t':1.2}}]
            P.append({'name':f'{k} {n} {w}','steps':[low,go]+over+[{'stick':0}],'trims':True,'ends':8.7})
json.dump(P,open(B+'/plans/j1.json','w')); print(len(P))
json.dump([{'name':k,'steps':[{**g,'stick':0}],'trims':True,'ends':8.7} for k,g in (('Crouch',{'l2':[1,.1,.1]}),('Compress',{'r2':[1,.2,.1]}),('tall',{}))],open(B+'/plans/j3.json','w'))
# j4: the hands of j1 that part the two games, for each switch alone; j5: the stick first, the stance let go 0.3 s after it
json.dump([p for p in P if p['name'].split(' ')[1] in('-45','-30') and p['name'].split(' ')[2] in('long','kept')],open(B+'/plans/j4.json','w'))
Q=[]
for k,leg,full,a,a0 in (('L.75','l2',.75,.3,.1),('L1','l2',1,.5,.1),('R.75','r2',.75,.1,0),('R1','r2',1,.3,0)):
    for n in (-45,-30,-15):
        Q.append({'name':f'{k} {n} later','steps':[{leg:[1,a0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}},{'stick':[-1,0,.1],'until':{'t':.3}},{leg:[0,0,.05],'until':{'t':.9}},{'stick':0}],'trims':True,'ends':8.7})
json.dump(Q,open(B+'/plans/j5.json','w'))
# j6: the coach's timing: the stance let go early in the low turn, the stick over when the push is done: 0.45, 0.6 or 0.75 s later, or as soon as the feet carry 0.8 body weights or less (0.75 s at most); the stance again 0.4 s after the stick (`again`), with the stick (`with`) or not (`long`)
C=[]
for k,leg,a,a0 in (('L1','l2',.5,.1),('R1','r2',.3,0)):
    for n in (-65,-55,-45):
        for w in ('.45','.6','.75','light'):
            for g in (('again','with','long') if w in ('.45','light') else ('again','long')):
                wait={'light':.8,'t':.75} if w=='light' else {'t':float(w)}
                over=[{'stick':[-1,0,.1],'until':{'t':.4}},{leg:[1,0,.1],'until':{'t':.8}}] if g=='again' else [{'stick':[-1,0,.1],**({leg:[1,0,.1]} if g=='with' else {}),'until':{'t':1.2}}]
                C.append({'name':f'{k} {n} {w} {g}','steps':[{leg:[1,a0,.1],'stick':[1,a,.1],'until':{'round':n,'since':5.5}},{leg:[0,0,.05],'until':wait}]+over+[{'stick':0}],'trims':True,'ends':8.7})
json.dump(C,open(B+'/plans/j6.json','w')); print(len(C))
