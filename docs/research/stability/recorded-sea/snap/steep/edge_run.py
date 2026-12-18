"""Replay only the eligible S pairs and the saved posture control. From repo root."""
import csv, json, sys
from collections import defaultdict
from screen import offset, more
from wave import grade, records, label, b, here, s
from readers import read


def groups():
    out = defaultdict(dict)
    with (here/'starts.csv').open() as f:
        for r in csv.DictReader(f):
            if r['side'] == 'pocket' and float(r['q']) >= .25:
                key = (int(r['seed']), int(r['wave']), r['lineup'])
                out[key][r['drive']] = int(r['tick'])
    assert sum(map(len, out.values())) == 12
    return out


def replay(key, starts, side, saved, mode='edge', **extra):
    seed, wave, lineup = key
    name = f'{mode}-{side}-{lineup}'
    prefix = b/'logs'/label(seed, wave, name)
    plan, arms = prefix.with_suffix('.plan'), prefix.with_suffix('.arms')
    plan.write_text(json.dumps(starts))
    ids = ['S', '30'] if 926 in starts.values() else ['S']
    matrix = json.loads((s/'matrix.json').read_text())
    arms.write_text(json.dumps([r for r in matrix if r['id'] in ids]))
    path = grade(seed, wave, name, side, starts, PLAN=str(plan), PRESS=str(arms),
                 AFTER_ORDER='2.1', KEEP_DOWN='on' if lineup=='lip34' else 'off',
                 **(offset if lineup=='in' else more if lineup=='adj' else {}), **extra)
    log = (b/'logs'/f'{prefix.name}-{seed}-{wave}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log
    assert not list(records(path,'left'))
    orders = {r['script']:r['tick'] for r in records(path,'site')}
    assert orders == starts, (orders,starts)
    rows = {(r['script'],r['id']):r for r in records(path,'press')}
    assert len(rows)==len(ids)*len(starts)
    for (script, arm),row in rows.items():
        ref = saved[side][*key,script][arm]
        assert row == ref, (key,side,script,arm,[k for k in row if row[k]!=ref[k]])
    print(prefix.name,len(rows),'exact press matches',flush=True)
    return path


if __name__ == '__main__':
    saved = read()
    for key, starts in groups().items():
        if sys.argv[1:] and list(key[:2]) != list(map(int,sys.argv[1:3])):
            continue
        for side in ('pocket','plain'):
            replay(key, starts, side, saved)
