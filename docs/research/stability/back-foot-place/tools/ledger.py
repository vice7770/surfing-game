import json,sys
R=[json.loads(l) for l in open(sys.argv[1])]
for r in R:
    if r['ask']==45 and 'at' not in r: print(r['v0'],r['foot'],r['front'],'| in, N: pressure %.0f fins %.0f rails %.0f | nose in, N m: pressure %.1f fins %.1f rails %.1f other water %.1f surfer %.1f | slip %.1f wet %.2f m2 drag %.2f pull %.2f place %.2f'%(r['in_pressure'],r['in_fins'],r['in_rails'],r['yaw_pressure'],r['yaw_fins'],r['yaw_rails'],r['yaw_rest'],r['yaw_rider'],abs(r['slip']),r['wet'],r['drag'],r['pull'],r['place']))
