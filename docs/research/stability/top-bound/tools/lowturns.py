"""Low turns of the pool as files for `running.ts` (README, "One body for many low turns"), as `turns.py` writes the found ones.
usage: lowturns.py <lows.json of the heaps> <folder out> <job.json,run.jsonl ...> -- <low turn's name> ...   (a job that rode the low turns by the hand alone, do: 'arrive', and what it wrote)"""
import json,os,sys
i=sys.argv.index('--'); OUT=sys.argv[2].rstrip('/')+'/'; os.makedirs(OUT,exist_ok=True); L={}; A={}; J={}
for pair in sys.argv[3:i]:
    j,r=pair.split(','); j=json.load(open(j))
    for l in j['lows']: L[l['name']]=l; J[l['name']]=j
    for d in map(json.loads,filter(str.strip,open(r))):
        if d['kind']=='arrival': A[d['name']]=d
for n in sys.argv[i+1:]:
    l,j,a=L[n],J[n],A[n]; sea=json.load(open(j['sea']+'/sea.json')); head=json.load(open(j['sea']+f"/w{j['wave']}.json"))
    d=dict(name=n.replace('|','_'),bench=n,swell=sea['swell'],seed=sea['seed'],wave=j['wave'],placed=round((head['placed']+l['place'][2])*60)/60,place=l['place'][:2],trims=l.get('trims',True) is not False,stand=round(a['stand']-l['place'][2],4),low=l['low'],t45=a['t'],button=round(a['t']-.3,4))
    json.dump(d,open(OUT+d['name']+'.json','w'),separators=(',',':')); print(d['name'],d['swell'],d['seed'],'wave',d['wave'],'placed',round(d['placed'],3),d['place'],'stand',d['stand'],'t45',d['t45'])
