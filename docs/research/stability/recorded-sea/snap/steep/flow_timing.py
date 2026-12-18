"""Exploratory paired timing check. Move the planned reversal 36 ticks earlier on both waters."""
import sys
from edge_run import groups
from flow_check import batch
from wave import here, save


def earlier(key, plans, reuse):
    seed, wave, track = key
    name = f'earlier-{seed}-{wave}-{track}'
    modes = [('original','early'), ('pocket','early')]
    orders = {script:t-36 for script,t in plans.items()}
    return [dict(seed=seed,wave=wave,lineup=track,tick=plans[script],side=side,**fields)
            for side,_,script,_,fields in batch(key,name,modes,plans,orders,reuse)]


if __name__=='__main__':
    rows = []
    for key,plans in groups().items():
        if key[2]=='lip34': continue
        rows.extend(earlier(key,plans,'--reuse' in sys.argv))
    assert len(rows)==22
    save(here/'flow-timing.csv',rows)
