"""Replay the same inputs with the game's mapped-surface velocity, then recheck the measured face."""
from run import extra
import json
import sys
from edge_check import measure
from edge_reduce import compact
from edge_run import groups
from readers import read
from screen import offset, more
from wave import run, b, s, here, source, records, press, job, save


def check(key, plans, saved, reuse):
    seed, wave, track = key
    name = f'flow-{seed}-{wave}-{track}'
    P = b/'logs'/(name+'.plan')
    arms = P.with_suffix('.arms')
    surf = ','.join(plans)
    modes = [('pocket','fixed'), ('plain','fixed'), ('pocket','play')]
    if track != 'lip34':
        modes.append(('pocket','steep'))
    play = press.replace('&backFoot=press','')
    variants = ';'.join(f'{side}/{mode}={press if mode=="fixed" else play}&pol=press&only=U@1,16'
                        for side, mode in modes)
    if not reuse:
        P.write_text(json.dumps(plans))
        arms.write_text(json.dumps([json.loads((s/'matrix.json').read_text())[0]]))
        run(name, seed, wave, bundle='flow', VARIANTS=variants, SURF=surf, SCRIPTS=job[4]+',hisway,'+surf,
            EXTRA=extra+'&flowW=pocket',
            SLIM='on', FORK='on', PLAN=str(P), PRESS=str(arms), AFTER_ORDER='2.1',
            KEEP_DOWN='on' if track=='lip34' else 'off',
            **(offset if track=='in' else more if track=='adj' else {}))
    log = (b/'logs'/f'{name}-{seed}-{wave}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log
    out = []
    fixed = {}
    for side, mode in modes:
        path = source(name, seed, side, mode)
        assert not list(records(path,'left')), path
        assert list(records(path,'done')), path
        rows = {r['script']:r for r in records(path,'press')}
        sites = {r['script']:r for r in records(path,'site')}
        summary = {r['script']:r for r in records(path,'summary')}
        for script,t in plans.items():
            site = sites.get(script)
            row = rows.get(script)
            if site:
                if mode=='steep':
                    assert site['valid'] and site['slope']>=35 and site['zdeg']>0 and site['aoc']>=0 and site['theta']>=45
                else:
                    assert site['tick']==t
            if row:
                assert site
            if mode=='fixed':
                fixed[side,script] = row
            ref = saved[side][*key,script]['S'] if mode=='fixed' else fixed[side,script]
            if side=='plain':
                assert row==ref, (key,script)
            miss = {} if row else summary.get(script, {})
            exp = row['exposure'][:121] if row else []
            out.append(compact(dict(seed=seed,wave=wave,lineup=track,tick=t,side=side,mode=mode,
                same=row==ref,order=site and site['tick'],slope=site and site['slope'],reserve=site and site['q'],forkReserve=row and row['trace'][0][3],
                steepFrames=sum(x[0]>=35 and x[1]>0 for x in exp),peak=max((x[0] for x in exp),default=None),
                missCause=miss.get('cause'),missAt=miss.get('fell'),afterStand=miss.get('fellAfterStand'),
                **measure(row))))
        print(name,side,mode,[(r['tick'],r['order'],r['fall'],r['exit']) for r in out
                              if r['side']==side and r['mode']==mode],flush=True)
    return out


if __name__=='__main__':
    saved = read()
    rows = []
    for key,plans in groups().items():
        if len(sys.argv)>2 and key[:2]!=tuple(map(int,sys.argv[1:3])): continue
        rows.extend(check(key,plans,saved,'--reuse' in sys.argv))
    if len(sys.argv)<=2:
        assert len(rows)==47
        save(here/'flow-check.csv',rows)
