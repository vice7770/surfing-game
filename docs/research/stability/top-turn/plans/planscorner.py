# corner: a surfer set down standing before the wall at the reef's corner, as the surfers in the clips arrive there: upright, the board 10 degrees up against the water; then the hand alone: the stance let go and the Snap pressed at once, the stick over w s later.
# python planscorner.py FOLDER TAG t along crest KIND. try: the first look, 4 to 6 m before the wall, with a ride that presses nothing; full: legs folded to Low or Crouch, 6, 7.5 or 9 m/s, the nose 45, 60 or 75 up the wave, w .1 to .45;
# soft: a slower way to the crest (the nose 15 or 30 up) and legs long at the wall. The last word: `asis`, or `noFall`: the fall test never ends the ride (settings.ts), to see whether the board would come round.
import json,sys,itertools
B,tag,t,x,z,kind=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6]),sys.argv[6]; P=[]
def add(name,leg,legs,rnd,v,w,ahead,snap=True,set_=None):
    k={'L':'r2','C':'l2'}[leg]; s=[{k:[1 if legs else 0,0,.001],**({'until':{'t':.02}} if snap else {})}]
    if snap: s+=[{k:[0,0,.05],'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],'until':{'t':1.3}},{'stick':0,'snap':0}]
    P.append({'name':name,'steps':s,'place':{'t':t,'along':x,'crest':z,'ahead':ahead,'round':rnd,'speed':v,'tilt':10,'legs':legs},'trims':False,'ends':t+3.5,**({'set':set_} if set_ else {})})
if kind=='try':
    for (rnd,v),a in itertools.product(((60,6),(60,7.5),(60,9),(45,7.5),(75,7.5)),(4,5,6)):
        for h in ('snap','still'): add(f'L {rnd}/{v:g} 0.2 {a} {h}','L',.3,rnd,v,.2,a,h=='snap')
F=(('asis',None),('noFall',{'noFall':1}))
if kind=='full':
    for leg,rnd,v,w,(g,s) in itertools.product('LC',(45,60,75),(6,7.5,9),(.1,.2,.3,.45),F): add(f'{leg} {rnd}/{v:g} {w} 5 {g}',leg,.3 if leg=='L' else .2,rnd,v,w,5,True,s)
if kind=='soft':
    for legs,rnd,w,(g,s) in itertools.product((.3,0),(15,30,45,60),(.1,.2,.3),F):
        if legs or rnd>=45: add(f'L {rnd}/7.5 {w} legs{legs:g} {"long" if not legs else "slow" if rnd<45 else "low"}-{g}','L',legs,rnd,7.5,w,5,True,s)
json.dump(P,open(f'{B}/plans/{tag}.json','w')); print(tag,len(P))
