"""Seed 5, first wave. No development drives or placement ticks chosen from this water."""
import json
import sys
from run import extra, run, b, s, job, press, here
from wave import script, records, source, save
from screen import offset
from edge_reduce import compact
from edge_check import measure


def trial(track, targets, reuse):
    seed, wave = 5, 1
    name = 'holdout-'+track
    plans = b/'logs'/(name+'.plan')
    arms = plans.with_suffix('.arms')
    modes = [(side,mode) for side in ['original','pocket'] for mode in ['ordinary','steep']]
    play = press.replace('&backFoot=press','')
    drives = [script(0.2,g,'R') for g in targets]
    if not reuse:
        plans.write_text('{}')
        arms.write_text(json.dumps([json.loads((s/'matrix.json').read_text())[0]]))
        surf = ','.join(drives)
        variants = ';'.join(f'{side}/{mode}={play}&pol=press&only=U@1,16' for side,mode in modes)
        run(name, seed, wave, bundle='flow', VARIANTS=variants, SURF=surf, SCRIPTS=job[4]+',hisway,'+surf,
            EXTRA=extra+'&flowW=pocket', SLIM='on', FORK='on', PLAN=str(plans), PRESS=str(arms),
            AFTER_ORDER='2.1', **(offset if track=='in' else {}))
    log = (b/'logs'/f'{name}-{seed}-{wave}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log
    out = []
    reference = {}
    for side,mode in modes:
        path = source(name,seed,side,mode)
        assert not list(records(path,'left')), path
        assert list(records(path,'done')), path
        rows = {r['script']:r for r in records(path,'press')}
        sites = {r['script']:r for r in records(path,'site')}
        summary = {r['script']:r for r in records(path,'summary')}
        for scriptName,target in zip(drives,targets):
            site = sites.get(scriptName)
            row = rows.get(scriptName)
            if mode=='steep' and site:
                assert site['valid'] and site['slope']>=35 and site['zdeg']>0 and site['aoc']>=0 and site['theta']>=45
            if side=='original':
                reference[mode,target] = row
            miss = {} if row else summary.get(scriptName, {})
            exp = row['exposure'][:121] if row else []
            out.append(compact(dict(seed=seed,wave=wave,lineup=track,target=target,side=side,mode=mode,
                same=row==reference[mode,target] if row else None,order=site and site['tick'],
                slope=site and site['slope'],reserve=site and site['q'],forkReserve=row and row['trace'][0][3],
                steepFrames=sum(x[0]>=35 and x[1]>0 for x in exp),peak=max((x[0] for x in exp),default=None),
                missCause=miss.get('cause'),missAt=miss.get('fell'),afterStand=miss.get('fellAfterStand'),
                **measure(row))))
        print(name,side,mode,[(r['target'],r['order'],r['fall'],r['exit']) for r in out
                              if r['side']==side and r['mode']==mode],flush=True)
    return out


if __name__=='__main__':
    rows = []
    for track, targets in [('std',[60,70,80]),('in',[55,65])]:
        rows.extend(trial(track,targets,'--reuse' in sys.argv))
    save(here/'flow-holdout.csv',rows)
