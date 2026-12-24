"""heights.py: how low the body is after the stand, and what the balance is told and does with it: today beside told .
  python3 -I heights.py n|o [seas]   medians over every surfer still up, by the seconds after the stand"""
import json,os,sys,statistics as st,collections
H=os.environ.get('RIDES',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'; m=sys.argv[1]; seas=sys.argv[2].split('-') if len(sys.argv)>2 else ('4','6')
T=(0.05,0.2,0.3,0.4,0.5,0.6,0.8,1.0,1.4,2.0)
OLD={'r2-1':'along','r2-straight':'straight','none-1':'tall','none-straight':'tallstraight'}
D=collections.defaultdict(lambda:collections.defaultdict(list)); n=collections.Counter()
for z in 'MB':
    for s in range(int(seas[0]),int(seas[-1])+1):
        p=f'{H}{z}{s}{m}.jsonl'
        if not os.path.exists(p) or not open(p).read().rstrip().endswith('}') or '"kind":"done"' not in open(p).read()[-400:]: continue
        cols=None
        for l in open(p):
            d=json.loads(l)
            if d['kind']=='control': cols=d['cols']
            elif d['kind']=='p' and d['start']==0:
                r=dict(zip(cols,d['p']))
                for t in T:
                    if abs(r['tS']-t)<0.026:
                        for k in('depth','told','tall','share','asked','lean','roll','load','feet','nose'): D[d['style'],t][k].append(r[k] if k not in('asked','lean','roll','feet') or r[k] is None else (r[k] if k!='asked' else r[k]))
            elif d['kind']=='end' and d['start']==0 and d['stand'] is not None: n[d['style']]+=1
med=lambda v,f:(format(st.median([x for x in v if x is not None]),f) if [x for x in v if x is not None] else '-')
for h in('none','r2','l2'):
    for at in('0.2',):
        key=f'{h}-{at}'; a=OLD.get(key,key)
        for k,f,u in(('tall','.2f','the body over the feet, m'),('depth','.2f','the legs folded, m'),('told','.2f','the depth the balance is told, m'),('share','.2f','share of the balance that knows the water'),('asked','.0f','lean asked, deg'),('lean','.0f','lean, deg'),('roll','.0f','board over, deg'),('load','.2f','weight on the feet'),('feet','.0f','feet across the board, mm'),('nose','.0f','nose, deg')):
            for name,y in(('today',a),('told',key+'+told')):
                print(f"{h:5s}{at} {name:6s}{u:42s}"+''.join(med(D[y,t][k],f).rjust(8) for t in T)+f"   ({len(D[y,T[0]]['tall'])} surfers at the stand)")
        print(f"{'':53s}"+''.join(f'{t}'.rjust(8) for t in T)+'  s after the stand\n')
