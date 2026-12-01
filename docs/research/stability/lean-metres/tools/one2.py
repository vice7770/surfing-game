import json,sys,math
p,sc,wv=sys.argv[1],sys.argv[2],int(sys.argv[3])
g=1 if sc.endswith('left') else -1
rows={}
for l in open(p):
  if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"') or l.startswith('{"kind":"f"')): continue
  d=json.loads(l)
  if d.get('script')!=sc or d.get('wave')!=wv: continue
  rows.setdefault(d['tS'],{}).update({(d['kind']+'.'+k):v for k,v in d.items()})
for t in sorted(rows):
  if t<1.5 or round(t*60)%3: continue
  r=rows[t]
  o=lambda k: r.get('o.'+k,float('nan')); w=lambda k: r.get('w.'+k,float('nan'))
  e=math.degrees(math.atan2(g*w('cPA'),w('cH'))) if 'w.cPA' in r else float('nan')
  print(f"{t:.2f} sent{g*o('mS') if r.get('o.mS',0) else g*o('ask'):.1f} rB{g*o('rBank'):.1f} rYaw{g*o('rYaw'):.0f} yaw{g*r.get('f.yaw',0):.0f} bank{g*o('bank'):.1f} roll{g*o('roll'):.1f} e{e:.1f} M{-g*w('qRid'):.0f} uA{-g*o('uA')*57.3:.1f} aRest{g*o('aRest')*57.3:.1f} aSat{o('aSat')} res{r.get('f.res')} v{o('vS'):.1f}")
