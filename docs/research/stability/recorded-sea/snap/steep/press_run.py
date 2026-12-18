"""Freeze steep entries before inspecting any scores. Pair by wave, script and sea tick."""
from screen import *
original=('normal','lip34','lip24')
def plan_for(seed,wave,scans):
    track=scans[0] if scans[0] in original else 'in' if scans==['forward'] else 'adj' if scans==['aligned'] else 'std'
    data=collect(seed,wave,scans)
    starts={}
    states=set()
    for r in data:
        if track in original:
            if not (r['order'] and r['valid'] and r['slope']>=35 and r['zdeg']>0 and r['aoc']>=0):continue
        elif r['event']!='hit':continue
        state=(r['tick'],r['x'],r['z'],r['heading'],r['q'])
        if state in states:continue
        states.add(state)
        starts[r['script']]=r['tick']
    path=b/'logs'/f'plan-{track}-{seed}-{wave}.json'
    if path.exists():assert starts==json.loads(path.read_text())
    else:path.write_text(json.dumps(starts,indent=2))
    save(b/'logs'/f'screen-{track}-{seed}-{wave}.csv',data)
    return path,starts,data

def trial(seed,wave,plan,starts,side,kind):
    track=plan.stem.split('-')[1]
    name=f'{kind}-{side}-{track}'
    table=source(label(seed,wave,name),seed,side)
    if not table.exists() or not list(records(table,'done')):
        table=grade(seed,wave,name,side,starts,PLAN=str(plan),
         PRESS=str(s/((kind if kind!='repeat' else 'solo')+'.json')),AFTER_ORDER='2.1',KEEP_DOWN='on' if track in original else 'off',**(offset if track=='in' else more if track=='adj' else {}))
    planned={r['script']:r for r in records(table,'site')}
    forks={r['script']:r for r in records(table,'fork')}
    left=list(records(table,'left'))
    assert not left, left[:2]
    assert all(r['tick']==starts[k] for k,r in planned.items())
    if side=='pocket':
        assert starts.keys()==planned.keys(),(starts,planned.keys())
        assert all(r['slope']>=35 and r['zdeg']>0 and r['valid'] for r in planned.values())
    print(seed,wave,side,kind,len(planned),'orders',len(forks),'forks',flush=True)
    return table

def arms(seed,wave,scans):
    path,starts,data=plan_for(seed,wave,scans)
    if not starts:return
    print(seed,wave,starts,flush=True)
    for side in ['pocket','plain']:
        table=trial(seed,wave,path,starts,side,'matrix')
        if side=='pocket':
            for order in records(table,'site'):
                first=next(r for r in data if r['tick']==order['tick'] and r['script']==order['script'])
                for field in ('x','z','tick','slope','speed','time','q'):
                    assert first[field]==order[field],(order['script'],field,first[field],order[field])
        if (seed,wave,path.stem.split('-')[1])==(4,1,'in'):
            small={r['script']:starts[r['script']] for r in records(table,'fork')}
            if small:
                k=next(iter(small))
                for kind in ('solo','repeat','beside'):
                    trial(seed,wave,path,{k:starts[k]},side,kind)
                (b/'logs'/f'controls-{side}').write_text(str(path.stem))
if __name__=='__main__':arms(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3:])
