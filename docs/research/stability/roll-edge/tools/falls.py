import json,sys
O=sys.argv[1]
L={}
for l in open(O+'/rides.jsonl'):
  d=json.loads(l); L[d['id']]=d
fr={}
for s in (1,2,3):
  for l in open(f'{O}/big_s{s}.jsonl'):
    if l.startswith('{"kind":"o"'):
      d=json.loads(l); fr.setdefault(f"big:s{s}:w{d['wave']}:{d['script']}",[]).append(d)
for k,v in sorted(L.items()):
  sc=v['script']
  if not sc.startswith(("compress:l","compress:r","crouch:l","crouch:r")): continue
  if not (v['fell'] and v['cause']=='balance'): continue
  sg=1 if sc.endswith('left') else -1
  f=fr.get(k,[])
  def at(t):
    c=[x for x in f if abs(x['tS']-t)<0.009]; return c[0] if c else None
  row=[]
  for t in (2.0,2.25,2.5,2.75,3.0,v['fellAt']-0.25,v['fellAt']-0.05):
    x=at(round(t*60)/60)
    if x: row.append(f"{t:.2f}:b{sg*x['bank']:.0f}/r{sg*x['roll']:.0f}/v{x['vS']:.1f}")
  print(k, v['fellAt'], v['separation'], ' '.join(row))
