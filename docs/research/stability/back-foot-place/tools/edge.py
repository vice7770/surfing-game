import json,sys,statistics as S
R=[json.loads(l) for l in open(sys.argv[1])]; K={(r['foot'],r['front'],r['stance'],r['v0'],r['ask']):r for r in R if 'at' not in r and not r.get('fell')}
print('at 48 deg of board, half and half: how far across the feet press, mm | share of the reach | both knees | back knee | ankle rest deg')
for v in (6,8,10):
  for f in (.3,.22,.15,.09):
    print(v,f,' | '.join('%s %3.0f mm %.2f knees %.2f back %.2f rest %.1f'%(s[:5],K[f,.5,s,v,48]['press']*1000,K[f,.5,s,v,48]['edge'],K[f,.5,s,v,48]['knees'],K[f,.5,s,v,48]['backKnee'],K[f,.5,s,v,48]['rest']) for s in('stand','crouch','compress')))
