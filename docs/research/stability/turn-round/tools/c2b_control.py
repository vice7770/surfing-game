"""3.9j C2b's control (REGISTRATION.md §13): until its first trigger, the held start's samples equal the C1 ψ 50° Compress
bot's on the same crest.

usage: python3 -I c2b_control.py <probe json> [<probe json> ...]

Per crest: the S-line's samples with `ph` -1 (the held start), index k, against the C1 bot (psi 50, compress 1) of the same
crest, while it has samples: ground, through, res, riding and the budget row `bud` on index k; share and psiNow of the
S-line's k against the bot's k + 1 (the bot records them before its step, the S-line after its step but before the
water's next step, so these two differ by the water's one step: reported as the largest difference, not counted); the
stick `st` against the bot's `heldSteer` k. Prints the rows compared and equal per file, and the first differing row.
"""
import json
import sys

for path in sys.argv[1:]:
    with open(path) as f:
        d = json.load(f)
    if d.get('sstart') != 'held':
        print(f'{path}: sstart {d.get("sstart")}, not held')
        continue
    bots = d['bots']
    steer = d['heldSteer']
    index = {(b['crest'], b['psi'], b['compress']): i for i, b in enumerate(bots)}
    rows = same = 0
    first = None
    lines = 0
    dshare = dpsi = 0.0
    for sl in d['slines']:
        i = index.get((sl['crest'], 50, 1))
        if i is None:
            continue
        lines += 1
        b, st = bots[i]['samples'], steer[i]
        for k, s in enumerate(sl['samples']):
            if s['ph'] != -1 or k >= len(b):
                break
            rows += 1
            diffs = [x for x in ('ground', 'through', 'res', 'riding', 'bud') if s[x] != b[k][x]]
            if s['st'] != st[k]:
                diffs.append('st')
            if k + 1 < len(b):
                dshare = max(dshare, abs(s['share'] - b[k + 1]['share']))
                if s['psiNow'] == s['psiNow'] and b[k + 1]['psiNow'] == b[k + 1]['psiNow']:
                    dpsi = max(dpsi, abs(s['psiNow'] - b[k + 1]['psiNow']))
            if diffs:
                if first is None:
                    first = (sl['crest'], k, diffs)
            else:
                same += 1
    print(f'{path}: {lines} lines with a C1 ψ 50° Compress bot; {rows} held-start rows, {same} equal on ground, through, res, '
          f'riding, bud and the stick' + (f'; first difference crest {first[0]} row {first[1]}: {first[2]}' if first else '')
          + f'; share and ψ against the bot\'s next row: max |diff| {dshare:.4f} and {dpsi:.3f} deg (read-out timing)')
