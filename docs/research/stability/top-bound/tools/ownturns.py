"""The low turns of a `found/movements-*.json` with a movement of their own ([{ low, ride, arrival, movement }]) as files for `running.ts` (README, "In the running sea").
usage: ownturns.py <movements.json> <folder of the recorded seas, one a name's first two letters> <folder out>   Writes `<name>.json` (the low turn) and `<name>.skill.json` (SKILL: the movement) a low turn."""
import json,os,sys
M,SEAS,OUT=sys.argv[1:4]; os.makedirs(OUT,exist_ok=True)
for d in json.load(open(M)):
    n=d['low']; l=d['ride']; a=d.get('arrival',{}); s=f"{SEAS}/{n[:2]}"; w=int(n.split('|')[0].split('-')[1]); sea=json.load(open(s+'/sea.json')); head=json.load(open(f'{s}/w{w}.json')); f=n.replace('|','_'); t=a.get('t') or d['t45']
    json.dump(dict(name=f,bench=n,swell=sea['swell'],seed=sea['seed'],wave=w,placed=round((head['placed']+l['place'][2])*60)/60,place=l['place'][:2],trims=l.get('trims',True) is not False,stand=0,low=l['low'],t45=t,button=round(t-.3,4)),open(f'{OUT}/{f}.json','w'),separators=(',',':'))
    json.dump(dict(plan=d['movement']['plan'],y=d['movement']['y']),open(f'{OUT}/{f}.skill.json','w'),separators=(',',':')); print(f,sea['swell'],sea['seed'],'wave',w,'put in at',round(head['placed']+l['place'][2],2),'s, crest 4.5 m behind at',t)
