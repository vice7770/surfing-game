"""Replay the same inputs with the game's mapped-surface velocity, then recheck the measured face."""
import json
import sys
from run import extra
from edge_check import measure
from edge_reduce import compact
from edge_run import groups
from readers import read
from screen import offset, more
from wave import run, b, s, here, source, records, press, job, save


def batch(key, name, modes, drives, plan, reuse):
    for side, mode, script, _, row, fields in trials(key, name, modes, drives, plan, reuse):
        yield side, mode, script, row, fields


def trials(key, name, modes, drives, plan, reuse, actions=None, *, duration=2.1, timing=None, bundle='flow'):
    """Drive the same scripts from rest. Only the bench's fixed mode enables back-foot press."""
    seed, wave, track = key
    if actions is None:
        actions = [json.loads((s/'matrix.json').read_text())[0]]
    ids = [action['id'] for action in actions]
    assert ids and len(ids) == len(set(ids))
    path = b/'logs'/(name+'.plan')
    arms = path.with_suffix('.arms')
    if reuse:
        assert json.loads(arms.read_text()) == actions and json.loads(path.read_text()) == plan
    else:
        surf = ','.join(drives)
        play = press.replace('&backFoot=press','')
        variants = ';'.join(f'{side}/{mode}={press if mode=="fixed" else play}&pol=press&only=U@1,16'
                            for side, mode in modes)
        path.write_text(json.dumps(plan))
        arms.write_text(json.dumps(actions))
        run(name, seed, wave, bundle=bundle, VARIANTS=variants, SURF=surf, SCRIPTS=job[4]+',hisway,'+surf,
            EXTRA=extra+'&flowW=pocket', SLIM='on', FORK='on', PLAN=str(path), PRESS=str(arms), AFTER_ORDER=str(duration),
            LINE_TIMING=json.dumps(timing or {}),
            KEEP_DOWN='on' if track=='lip34' else 'off',
            **(offset if track=='in' else more if track=='adj' else {}))
    log = (b/'logs'/f'{name}-{seed}-{wave}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log
    for side, mode in modes:
        path = source(name, seed, side, mode)
        assert not list(records(path,'left')), path
        assert list(records(path,'done')), path
        observed = list(records(path, 'press'))
        rows = {(r['script'], r['id']): r for r in observed}
        assert len(rows) == len(observed)
        if bundle == 'continuity':
            # The parent continued on the actual session. Only its output label differs.
            assert ids[0] == 'tick80'
            for script in drives:
                control = rows.get((script, ids[0]))
                if control:
                    parent = rows.pop((script, 'parent'))
                    assert parent == dict(control, id='parent'), (name, script, 'parent mismatch')
        assert all(script in drives and arm in ids for script, arm in rows)
        sites = {r['script']:r for r in records(path,'site')}
        summary = {r['script']:r for r in records(path,'summary')}
        for script in drives:
            site = sites.get(script)
            if site and mode=='steep':
                assert site['valid'] and site['slope']>=35 and site['zdeg']>0 and site['aoc']>=0 and site['theta']>=45
            elif site and script in plan:
                assert site['tick']==plan[script]
            for arm in ids:
                row = rows.get((script, arm))
                miss = {} if row else summary.get(script, {})
                # A rider can separate on the shared order step, before any
                # copies exist. Only accept that exact, documented loss.
                if site and not row and mode == 'steep':
                    assert miss.get('cause') and round(miss['fell']*60) == site['tick'], (path, script, arm)
                    assert not any((script, i) in rows for i in ids)
                else:
                    assert bool(row) == bool(site), (path, script, arm)
                exp = row['exposure'][:121] if row else []
                fields = compact(dict(order=site and site['tick'],slope=site and site['slope'],
                    reserve=site and site['q'],forkReserve=row and row['trace'][0][3],
                    steepFrames=sum(x[0]>=35 and x[1]>0 for x in exp),peak=max((x[0] for x in exp),default=None),
                    missCause=miss.get('cause'),missAt=miss.get('fell'),afterStand=miss.get('fellAfterStand'),
                    **measure(row)))
                yield side, mode, script, arm, row, fields
        print(name,side,mode,len(rows),'of',len(drives)*len(ids),'ordered and forked',flush=True)


def check(key, plans, saved, reuse):
    seed, wave, track = key
    name = f'flow-{seed}-{wave}-{track}'
    modes = [('pocket','fixed'), ('plain','fixed'), ('pocket','play')]
    if track != 'lip34':
        modes.append(('pocket','steep'))
    out = []
    fixed = {}
    for side,mode,script,row,fields in batch(key,name,modes,plans,plans,reuse):
        if mode=='fixed':
            fixed[side,script] = row
        ref = saved[side][*key,script]['S'] if mode=='fixed' else fixed[side,script]
        if side=='plain':
            assert row==ref, (key,script)
        out.append(dict(seed=seed,wave=wave,lineup=track,tick=plans[script],side=side,mode=mode,
                        same=row==ref,**fields))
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
