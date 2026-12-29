import json,sys
# job.py <sea> <wave> <hand> <after,...> <views,...> [extra key=json]
import os; N=os.environ['BEND']  # the scratch folder with rec/, shots/, offsets.json
sea,wave,hand,after,views=sys.argv[1:6]; rec=json.load(open(f'{N}/rec/{sea}.json')); off={}
for f in ('offsets.json','offsets2.json'): off.update(json.load(open(f'{N}/{f}')))
q=next(s for s in rec['surfers'] if s['hand']=='swim' and s['wave']==int(wave)); size=sea.rstrip('0123456789').capitalize(); seed=int(sea[len(size):])
job=dict(out=f'{N}/shots/{sea}-w{wave}-{hand}',address=f'{N}/address.txt',size=size,seed=seed,offset=off[sea],placed=q['placed'],hand=hand,after=[float(v) if '.' in v else int(v) for v in after.split(',')],views=views.split(','))
for e in sys.argv[6:]: k,v=e.split('=',1); job[k]=json.loads(v)
p=f"{job['out']}.job.json"; json.dump(job,open(p,'w')); print(p, 'bench pop', q['pop'])
