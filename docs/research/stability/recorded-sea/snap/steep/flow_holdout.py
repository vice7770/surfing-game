"""Seed 5, first wave. No development drives or placement ticks chosen from this water."""
import sys
from flow_check import batch
from wave import script, here, save


def trial(track, targets, reuse):
    key = 5, 1, track
    modes = [(side,mode) for side in ['original','pocket'] for mode in ['ordinary','steep']]
    drives = {script(0.2,g,'R'):g for g in targets}
    out = []
    reference = {}
    for side,mode,drive,row,fields in batch(key,'holdout-'+track,modes,drives,{},reuse):
        if side=='original':
            reference[mode,drive] = row
        out.append(dict(seed=key[0],wave=key[1],lineup=track,target=drives[drive],side=side,mode=mode,
                        same=row==reference[mode,drive] if row else None,**fields))
    return out


if __name__=='__main__':
    rows = []
    for track, targets in [('std',[60,70,80]),('in',[55,65])]:
        rows.extend(trial(track,targets,'--reuse' in sys.argv))
    save(here/'flow-holdout.csv',rows)
