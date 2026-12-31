# striptop.py TAG [TAG …] : the turn at the top on the strip, game by game: the strict count from above and as the beach sees it, where on the wave, how steep, how fast; and the videos' turn (seen 30 up or more, highest nose in the upper half, 45 below as seen within 0.65 s, not in the white)
import json,os,sys,glob,statistics as S,collections
T=os.environ['TT']+'/runs/'; m=lambda L:'-' if not L else f'{S.median(L):.2f}'.rstrip('0').rstrip('.')
def load(tag):
    R=[];ST=None;H=None;K=set()
    for f in sorted(glob.glob(f'{T}{tag}-strip?.jsonl')):
        for l in open(f):
            try: d=json.loads(l)
            except Exception: continue
            if d['kind']=='sea': ST=d['starts'];H=d
            if d['kind']=='ride' and (d['arm'],d['wave'],d['name']) not in K: K.add((d['arm'],d['wave'],d['name'])); R.append(d)
    return R,ST,H
if __name__=='__main__':
  for tag in sys.argv[1:]:
    R,ST,H=load(tag); print(f"== {tag}: strip {H['strip']['points']}, {H['strip']['height']} m high, {len({d['wave'] for d in R})} starts, {len(R)} rides")
    for arm in H['arms']:
      for word in('time nose','alone'):
        D=[d for d in R if d['arm']==arm and d['name'].split()[0] in word.split()]; Z=[d for d in D if d['m'].get('top')]; U=[d for d in Z if d['m']['top']['nose']>=10 and (d['m']['top']['foam'] or 0)>=0]
        c20=[d for d in U if 'c20' in d['m']]; c45=[d for d in U if 'c45' in d['m'] and d['m']['at45']['foam']>=0]; t=[d['m']['c45'] for d in c45]; n=lambda q:f"{len(q)} ({len({d['wave'] for d in q})} starts)"
        print(f"{arm} {'with the button' if word!='alone' else 'the stick alone'}: hands that get to the button {len(D)}, thrown {len(Z)}, nose 10 up the wave after it {len(U)} | from above 20 / 45 below {n(c20)} / {n(c45)}, 45 in {m(t)} s, best {min(t,default=0):.2f}, within 0.5 / 0.65 {sum(x<=.5 for x in t)} / {sum(x<=.65 for x in t)}")
        s=[d for d in Z if d['m'].get('sTop') and d['m']['sTop']['foam']>=0]; h=[d for d in s if 30<=d['m']['sTop']['nose']<=90 and (d['m']['sTop']['load'] or 0)>.2]; hu=[d for d in h if d['m']['sTop']['face']>=.5]; v=[d for d in hu if 's45' in d['m']]
        print(f"     as the beach sees it: highest nose {m([d['m']['sTop']['nose'] for d in s])}; 45 below at all {n([d for d in s if 's45' in d['m']])}; 30 to 90 up on loaded feet {n(h)}, in the upper half {n(hu)}, of these 20 / 45 below {n([d for d in hu if 's20' in d['m']])} / {n(v)}, THE VIDEOS' TURN (45 within 0.65 s) {n([d for d in v if d['m']['s45']<=.65])}")
        print(f"     all thrown: throw at {m([d['m']['throw']['face'] for d in Z])} of the height, {m([d['m']['throw']['v'] for d in Z])} m/s, slope {m([d['m']['throw']['slope'] for d in Z])}; highest nose at {m([d['m']['top']['face'] for d in Z])}, {m([d['m']['top']['v'] for d in Z])} m/s, slope {m([d['m']['top']['slope'] for d in Z])}; down within 1 / 2 s of the throw {sum(d['fell'] is not None and d['m']['after']<1 for d in Z)} / {sum(d['fell'] is not None and d['m']['after']<2 for d in Z)}")
        if c45: print(f"     the {len(c45)} that come round: highest nose {m([d['m']['top']['nose'] for d in c45])} from above, at {m([d['m']['top']['face'] for d in c45])} of the height, slope {m([d['m']['top']['slope'] for d in c45])}, {m([d['m']['top']['v'] for d in c45])} m/s; at 45 below slope {m([d['m']['at45']['slope'] for d in c45])}, load {m([d['m']['at45']['load'] for d in c45])}; seconds up after 45 below {m([(d['fell'] or d['ends'])-d['m']['top']['t']-d['m']['c45'] for d in c45])}")
      D=[d for d in R if d['arm']==arm and d['m'].get('top') and d['name'].split()[0]!='alone']
      for lab,a in(('slope at the highest nose',(0,12,25,40,60,90)),):
        print('     by slope and speed there, 45 below of thrown:',' | '.join(f"{lo}-{hi} deg: "+', '.join(f"{w} {sum('c45' in d['m'] and d['m']['top']['nose']>=10 for d in q)}/{len(q)}" for w,x,y in(('<4 m/s',0,4),('4-5',4,5),('5+',5,99)) for q in [[d for d in D if lo<=d['m']['top']['slope']<hi and x<=d['m']['top']['v']<y]]) for lo,hi in zip(a,a[1:])))
