"""The seven found turns of the free body as one file each (`../found/turns/`), for `running.ts` and for a film. usage: turns.py <folder with jobs/ and runs/ of step 2>
A file holds: the sea (swell, seed, the wave's number on the bench), `placed` (s of the sea at which the surfer is put in), `place` (m further along the wave than the game's own start, and nearer to the beach), `low` (the low turn's hand, as steps),
`t45` (s after the stand at which the crest is 4.5 m behind the body: the clock), `button` and `thrown` (s after the stand), `x` (the search's own 97 numbers, each 0 to 1 between its ends) and `body`, the same in plain units: each part one number every 0.075 s from the button on, straight between them."""
import json,os,sys
B=sys.argv[1].rstrip('/')+'/'; HERE=os.path.dirname(os.path.abspath(__file__)); OUT=HERE+'/../found/turns/'; os.makedirs(OUT,exist_ok=True)
PARTS=[('shoulders',-2.2,2.2,'rad, + to the beach'),('trunk',-1.6,1.6,'rad to the side, + to the beach'),('feet',-.3,.3,'m across the board, + the wave side'),('along',-.3,.3,'m of weight, - toward the tail'),('legs',0,1,'0 long, 1 as deep as Low'),('hip',-140,140,'N m that turn the board')]
BASE=[('button',-.3,.7),('gap',.05,.8),('first',-30,30),('over',-30,45),('share',.2,2),('lead',0,.3),('after',0,5)]
two=json.load(open(HERE+'/../found/two.json'))
def pick(n,name):
    """The firmest found turn that passes at its own arrival; where none was tried for firmness, the best whole one of the search."""
    L=two.get(name)
    if L: t=sorted(L,key=lambda t:(-(t['own'].get('pass') or 0),-t['passes'],-t['whole']))[0]; return t['x'],t['free'],t['own'],f"{t['whole']} of {t['rides']} whole, {t['passes']} pass with small changes"
    Y=[d for d in map(json.loads,open(B+f'runs/two-{n}.jsonl')) if d['kind']=='try' and d['v'][0].get('whole')]; d=max(Y,key=lambda d:d['v'][0]['nose']); return d['x'],d['free'],d['v'][0],'not tried for firmness'
for n in (1,2,5,6,8,9,10):
    j=json.load(open(B+f'jobs/two-{n}.json')); A=[d for d in map(json.loads,open(B+f'runs/two-{n}.jsonl')) if d['kind']=='arrival' and d['start']==[0,0]][0]; sea=json.load(open(j['sea']+'/sea.json')); head=json.load(open(j['sea']+f"/w{j['wave']}.json"))
    x,free,own,firm=pick(n,j['name']); o={k:a+(b-a)*x[i] for i,(k,a,b) in enumerate(BASE)}; r=lambda v:round(v,4)
    body={k:dict(unit=u,every=.075,numbers=[r(a+(b-a)*x[len(BASE)+p*15+i]) for i in range(15)]) for p,(k,a,b,u) in enumerate(PARTS)}
    button=max(A['t']-.35+2/60,A['t']+o['button']); thrown=max(button+.05,A['t']+o['button']+o['gap'])
    d=dict(name=f'arrival-{n if n<10 else "9b"}',bench=j['name'].split('|',1)[1] if j['name'][0]=='S' else j['name'],swell=sea['swell'],seed=sea['seed'],wave=j['wave'],placed=round((head['placed']+j['place'][2])*60)/60,place=j['place'][:2],trims=j.get('trims',True) is not False,stand=round(A['stand']-j['place'][2],4),low=j['low'],t45=A['t'],button=r(button),thrown=r(thrown),on_the_bench={k:own.get(k) for k in('nose','high','both45','least','pass')},firm=firm,free=bool(free),base={k:r(v) for k,v in o.items()},body=body,x=x)
    json.dump(d,open(OUT+d['name']+'.json','w'),indent=None,separators=(',',':')); print(d['name'],d['swell'],d['seed'],'wave',d['wave'],'placed',round(d['placed'],3),d['place'],'stand',d['stand'],'t45',d['t45'],'button',d['button'],'thrown',d['thrown'],d['on_the_bench'],d['firm'])
