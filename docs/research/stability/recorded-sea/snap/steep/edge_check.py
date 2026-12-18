"""Verify the opt-in game setting on the frozen inputs. Count a missed order as a failure."""
from edge_run import groups
from wave import run,b,s,here,source,records,press,job,save
from screen import offset,more
from readers import read
from edge_reduce import compact
import sys,json,math


def measure(row):
    if not row:
        return dict(up=False,fall='miss',speed=None,exit=None,course=None,turn=None,through=None)
    up = row['fell'] is None or row['fell']>2
    first=row['rows'][0]
    trace=row['trace'][:121]
    course=sum(math.remainder(y[1]-x[1],360) for x,y in zip(trace,trace[1:]))
    force=[r[2] for r in row['exposure'][1:37]]
    return dict(up=up,fall=row['fell'],speed=first[14],exit=row['rows'][13][14] if up else None,
                course=course,turn=sum(force)/36 if len(force)==36 else None,through=len(trace)-1)


def check(key,plans,saved,again=False):
    seed,wave,track=key
    name=f'check-{seed}-{wave}-{track}'
    P=b/'logs'/(name+'.plan')
    P.write_text(json.dumps(plans))
    arms=P.with_suffix('.arms')
    arms.write_text(json.dumps([json.loads((s/'matrix.json').read_text())[0]]))
    surf=','.join(plans)
    switches={'bounded':press.replace('=face&','=faceBounded&')}
    if key[:2]==(4,1):
        switches.update({k+'Play':v.replace('&backFoot=press','') for k,v in dict(face=press,**switches).items()})
    variants=';'.join(f'{side}/{id}={flags}&pol=press&only=U@1,16'
                      for side in ['pocket','plain'] for id,flags in switches.items())
    if not again:
        run(name,seed,wave,VARIANTS=variants,SURF=surf,SCRIPTS=job[4]+',hisway,'+surf,SLIM='on',
            FORK='on',PLAN=str(P),PRESS=str(arms),AFTER_ORDER='2.1',KEEP_DOWN='on' if track=='lip34' else 'off',
            **(offset if track=='in' else more if track=='adj' else {}))
    log=(b/'logs'/f'{name}-{seed}-{wave}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log
    out=[]
    for side in ['pocket','plain']:
        rows={'face':{k:saved[side][*key,k]['S'] for k in plans}}
        sites={}
        for variant in switches:
            path=source(name,seed,side,variant)
            assert not list(records(path,'left'))
            assert list(records(path,'done'))
            rows[variant]={r['script']:r for r in records(path,'press')}
            sites[variant]={r['script']:r for r in records(path,'site')}
        for script,t in plans.items():
            for variant,arm in rows.items():
                site=sites.get(variant,{}).get(script)
                if site:assert site['tick']==t
                row=arm.get(script)
                ref=rows[variant.removesuffix('Play')].get(script) if variant.endswith('Play') else rows['face'][script]
                out.append(compact(dict(seed=seed,wave=wave,lineup=track,tick=t,side=side,mode=variant,
                    same=row==ref,slope=site['slope'] if site else None,reserve=site['q'] if site else None,**measure(row))))
        print(name,side,[(r['tick'],r['fall'],r['up']) for r in out if r['side']==side and r['mode']=='bounded'],flush=True)
    return out


if __name__=='__main__':
    saved=read()
    rows=[]
    for key,plans in groups().items():
        if len(sys.argv)>2 and key[:2]!=tuple(map(int,sys.argv[1:3])): continue
        rows.extend(check(key,plans,saved,'--reuse' in sys.argv))
    if len(sys.argv)<=2:
        assert sum(r['mode']=='bounded' for r in rows)==24
        save(here/'edge-check.csv',rows)
