"""stand.py <the search's folder> [<folder of stored seas>]: the face under the surfer at the stand, and how long anybody lasts on that wave. The search's 29 waves (all hands and the search), then the stored seas (today's 18 hands and straight). Exploration."""
import glob,json,re,sys
from collections import defaultdict
def read(fs,found=False):
    W={}
    for f in fs:
        for l in open(f):
            d=json.loads(l)
            if d['kind']!='control' and d.get('start',0)!=0: continue
            if d['kind']=='control': s=d['swell'][0].upper()+str(d['seed']); C={c:i for i,c in enumerate(d['cols'])}
            elif d['kind']=='f' and d['style']=='straight' and d['tS']<=.3:
                x=W.setdefault(f"{s}/{d['wave']}",dict(slope=None,white=None,T=[],best=0,go=0)); x['slope']=max(x['slope'] or 0,d['slope'])
            elif d['kind']=='stand' and d['style']=='straight': W.setdefault(f"{s}/{d['wave']}",dict(slope=None,white=None,T=[],best=0,go=0))['white']=d['white']
            elif d['kind']=='best' and found:
                x=W[f"{s}/{d['wave']}"]; x['best']=max(x['best'],d['T'] if d['T'] is not None else 10)
            elif d['kind']=='end' and d['stand'] is not None:
                t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; T=min(t) if t else 10.
                x=W.setdefault(f"{s}/{d['wave']}",dict(slope=None,white=None,T=[],best=0,go=0))
                if d['style']=='straight': x['go']=T
                elif re.fullmatch(r'(r2|l2|p[236][ir])-([\d.]+)(\+path)?',d['style']): x['T'].append(T)
                elif found and d['style'] not in('search','along'): x['best']=max(x['best'],T)
    return W
key=lambda k:(k[0],int(k[1:].split('/')[0]),int(k.split('/')[1]))
W=read(sorted(glob.glob(sys.argv[1]+'/S-*.jsonl')),True)
print('the 29 waves: steepest face under the board in the first 0.3 s, white behind the surfer at the stand | longest today, straight on, longest of all that turned')
for k in sorted(W,key=lambda k:(k[0],-(W[k]['slope'] or 0))): x=W[k]; print(f"{k:6} {x['slope']:3} deg  white {x['white']} m | {max(x['T']):5.2f} {x['go']:5.2f} {x['best']:5.2f}")
for z,fs in(('Medium',glob.glob(sys.argv[2]+'/M*.jsonl')),('Big',glob.glob(sys.argv[2]+'/B*.jsonl'))) if len(sys.argv)>2 else ():
    W=read(sorted(fs)); print(f'\n{z}, stored seas: {len(W)} waves; longest of today\'s hands by the face at the stand')
    for a,b in((0,10),(10,15),(15,20),(20,25),(25,60)):
        K=[x for x in W.values() if x['slope'] is not None and a<=x['slope']<b and x['T']]
        if K: print(f"  {a:2d} to {b:2d} deg: {len(K):2d} waves, somebody up at 5 s on {sum(max(x['T'])>=5 for x in K):2d}, share of the hands up at 5 s {sum(sum(t>=5 for t in x['T'])/len(x['T']) for x in K)/len(K):.2f}, straight up at 5 s {sum(x['go']>=5 for x in K):2d}")
