"""Recount the committed RB trials without a recorded sea."""
from pathlib import Path
import csv

root = Path(__file__).resolve().parent


def read(name):
    with (root/name).open() as f:
        return list(csv.DictReader(f))


controls = {(r['wave'],r['target']):r for r in read('release-check.csv')
            if r['side']=='pocket' and r['action']=='tick80' and r['seed']=='4'}
unique = {}
for study in ['inputs','centre','short','keep']:
    rows = read(f'snap-{study}.csv')
    for r in rows:
        key = (r['wave'],r['target'])
        if r['hold']=='0' and r['release']=='80':
            reference = controls[key]
            for k in ['speed','order','exit','exit3','course3','fall']:
                assert r[k]==reference[k] or abs(float(r[k])-float(reference[k]))<.001
        assert int(r['framesHeld'])<=int(r['hold'])
        assert float(r['slope'])>=35 and float(r['forkReserve'])>=.25
        if r['mode']=='stock' and int(r['hold'])>0:
            uid = (*key,r['start'],r['hold'],r['release'])
            assert unique.setdefault(uid,r)==r
        if r['mode']=='keep' and r['hold']=='0':
            control = next(a for a in read('snap-inputs.csv') if a['wave']==r['wave']
                           and a['target']==r['target'] and a['hold']=='0')
            assert dict(r,mode='stock')==control

print('Unique stock RB trials',len(unique))
for k in ['fast','snap','up3']:
    print(k,sum(r[k]=='True' for r in unique.values()))
print('Best deadline',max(float(r['byDeadline']) for r in unique.values()))
for key, ref in controls.items():
    r = unique[*key,'25','15','80']
    print(*key,ref['course3'],r['course3'],ref['exit3'],r['exit3'],r['fall'])
for track in ('in','std'):
    trials = [r for r in read('snap-transfer.csv') if r['lineup']==track]
    assert len(trials)==12
    print(track,'entries',sorted({r['target'] for r in trials if r['order']}))
