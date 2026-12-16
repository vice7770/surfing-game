"""tabfix.py: writes the corrected roll columns for WATERFIX from the stored rows (straight) and the repeated lab (rails): k0.json (rail: the 0 deg row's at every angle), kr.json (rail: its own), and prints both beside the game's."""
import json,math,os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.abspath(HERE+'/../../../../..'); R=ROOT+'/docs/research/new-rider/'; D=180/math.pi
rows={}
for f in ('roll-plant/results/plant-point.jsonl','3.2/results/plant-speeds.jsonl'):
    for l in open(R+f):
        if not l.strip(): continue
        d=json.loads(l)
        if d.get('part')=='captive': rows.setdefault(d['v'],[]).append(d)
import re
src=open(ROOT+'/src/physics/predictiveBalance.ts').read()
game={}
for m in re.finditer(r"^  '([\d.]+)': \{ roll: \[([^\]]+)\], slip: \[([^\]]+)\], yaw: \[([^\]]+)\], rate: \[([^\]]+)\], drag",src,re.M): game[float(m[1])]=[float(m[i].split(',')[2]) for i in (2,3,4,5)]
straight={}
for v in sorted(rows):
    r=rows[v]; g=game[v]
    def least(c): return sorted([d for d in r if d['case']==c],key=lambda d:abs(d.get('deg',d.get('rate',0)) or 0))
    w=lambda d:d['parts']['waterInertia']['Kdeck']
    o,s,y=least('roll')[0],least('slip')[0],least('yawRate')[0]; p=least('rollRate-deck')
    x=[w(o)/(o['deg']/D),w(s)/(s['deg']/D),w(y)/y['rate'],sum(w(d)/d['rate'] for d in p)/len(p)]
    k=[round(a-b,2) for a,b in zip(g,x)]
    straight[('%g'%v)]=k
rail={};flat={}
for f in ('low.jsonl','high.jsonl'):
    p=HERE+'/dry/'+f
    if not os.path.exists(p): continue
    for l in open(p):
        d=json.loads(l)
        if d.get('stalled') or (d['v'],d['rail'])==(13,40): continue   # 13 at 40 has no trim (the game's rows leave it out too)
        rail[f"{d['v']}|{d['rail']}"]=[d[k]['dry'][2] for k in ('roll','slip','yaw','rate')]
for k in rail: flat[k]=rail[k.split('|')[0]+'|0']
json.dump({'straight':straight,'rail':flat},open(HERE+'/k0.json','w')); json.dump({'straight':straight,'rail':rail},open(HERE+'/kr.json','w'))
if len(sys.argv)>1:
    print('straight: speed, K per roll, slide, turn, roll rate: game -> corrected')
    for v in sorted(game): print('%5g  '%v,'   '.join('%7.1f -> %7.1f'%(a,b) for a,b in zip(game[v],straight['%g'%v])))
    for k in rail: print(k.rjust(6),' '.join('%8.1f'%z for z in rail[k]))
