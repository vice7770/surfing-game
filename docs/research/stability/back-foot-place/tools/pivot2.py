import json,sys,statistics as S
R=[r for r in map(json.loads,open(sys.argv[1])) if r['cap']=='feet']
for stick in(0,1):
  print('stick',stick,'| nose in 0.3 s, mean of three stances (least, most) | slip | nose up | furthest back the push stood | km/h after 1 s')
  for v in(5,6):
    for fr in(.5,.15):
      for f in(.3,.22,.15,.09):
        x=[r for r in R if (r['stick'],r['speed'],r['front'],r['foot'],r['thrown'])==(stick,v,fr,f,1)]
        print(v,'%.0f%%'%(fr*100),f,'| %.0f (%.0f, %.0f) | peak rate %.0f | slip %.0f | up %.0f | %.2f m | fell at %s'%(S.mean(r['d3'] for r in x),min(r['d3'] for r in x),max(r['d3'] for r in x),S.mean(r['rate'] for r in x),S.mean(r['slip'] for r in x),S.mean(r['pitch'] for r in x),S.mean(r['place'] for r in x),[r['fell'] for r in x]))
