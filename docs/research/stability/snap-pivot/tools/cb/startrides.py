"""3.9h amendment D: every ride that stood, by drive, with or without a labelled first turn (read only; added after
amendment D's seeds 1-3 were read, about 21:35 UTC on 2026-12-11; not one of amendment D's registered measures).

usage: python3 -I startrides.py <runs dir> <turns.jsonl> [ARMS=A0,P2] [SEEDS=1,2,3,4,5] [SCRIPTS=hisway:climb0,hisway:climb]

`lines.py start` and `bystart.py` read the first climbs that are labelled (the first step under 0.2 of the face). With
the stick from the stand some boards never reach the lower face, so they have no label. This lists every ride that
stood and sorts it by what became of it:
- **reached the lower face**: a first up turn is labelled (the reader's record in `turns.jsonl`);
- **fell in the first second** after standing, with no label;
- **fell at the top**: no label, the fall is within 3 s of standing, and the last standing frame is at 0.7 of the face
  or higher;
- **fell on the face**: no label, the fall is within 3 s of standing, lower on the face than that;
- **rode the face, fell later**: no label, a fall after 3 s;
- **stood 8 s**: no fall (with or without a label).
Per ride: the label's tS, the fall's tS, and at the last standing frame the share of the face (the S-line's), the
metres ahead of the crest, vW, the heading from the wave's travel toward the open side, the body's bank and the rail
(toward the open side), then the heading at tS 1.5 and 2.0, the lowest share, and vW at tS 5 and tS 7.9.
The classes were regrouped once after all five seeds were read (a fall on the face within 3 s was first counted with
the later falls); every ride is listed, so the classes only group them.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from climbread import fmt, load, med, table, theta_of  # noqa: E402


def main():
    root, turns = sys.argv[1], sys.argv[2]
    arms = (sys.argv[3] if len(sys.argv) > 3 else 'A0,P2').split(',')
    seeds = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3,4,5').split(',')]
    scripts = (sys.argv[5] if len(sys.argv) > 5 else 'hisway:climb0,hisway:climb').split(',')
    recs = [json.loads(line) for line in open(turns)]
    print(f'## Every ride that stood, by drive (seeds {seeds})\n')
    counts, lists = [], []
    for arm in arms:
        for script in scripts:
            lab = {(r['seed'], r['wave']): r for r in recs if r['arm'] == arm and r['script'] == script and r['ord'] == 1}
            rows, tally = [], {}
            v5, v8 = [], []
            for seed in seeds:
                path = f'{root}/{arm}/big_s{seed}.jsonl'
                if not os.path.exists(path):
                    continue
                for (_, w), rd in sorted(load(path, (script,)).items(), key=lambda kv: kv[0][1]):
                    sm = rd.get('summary')
                    if not sm or sm.get('stand') is None or not rd.get('f'):
                        continue
                    d = next((rd['s'][j]['dir'] for j in sorted(rd.get('s', {})) if rd['s'][j].get('dir')), 1)
                    kl = max(rd['f'])
                    g = lambda kind, k, key: (rd.get(kind, {}).get(k) or {}).get(key)
                    th = lambda k: theta_of(rd, k, d) if k in rd['f'] else None
                    fell = sm.get('fellAfterStand')
                    L = lab.get((seed, w))
                    sh_last = g('s', kl, 'sh')
                    if fell is None or fell >= 7.9:
                        what = 'stood 8 s'
                    elif L is not None:
                        what = 'reached the lower face'
                    elif fell < 1.0:
                        what = 'fell in the first second'
                    elif fell < 3.0 and sh_last is not None and sh_last >= 0.7:
                        what = 'fell at the top'
                    elif fell < 3.0:
                        what = 'fell on the face'
                    else:
                        what = 'rode the face, fell later'
                    if what == 'stood 8 s' and L is not None:
                        what = 'stood 8 s (after reaching the lower face)'
                    tally[what] = tally.get(what, 0) + 1
                    shs = [x['sh'] for x in rd.get('s', {}).values() if x.get('sh') is not None]
                    o = rd.get('o', {}).get(kl) or {}
                    v5.append(g('f', 300, 'vW') or 0.0)
                    v8.append(g('f', 474, 'vW') or 0.0)
                    rows.append([seed, w, what, fmt(L['tS0']) if L else '—', fmt(fell), fmt(sh_last), fmt(g('b', kl, 'aoc'), 1), fmt(rd['f'][kl]['vW']),
                                 fmt(th(kl), 1), fmt(d * o['bank'], 1) if 'bank' in o else '—', fmt(d * o['rail'], 1) if 'rail' in o else '—',
                                 fmt(th(90), 1), fmt(th(120), 1), fmt(min(shs)) if shs else '—', fmt(g('f', 300, 'vW')), fmt(g('f', 474, 'vW'))])
            if not rows:
                continue
            order = ['reached the lower face', 'fell in the first second', 'fell at the top', 'fell on the face', 'rode the face, fell later', 'stood 8 s', 'stood 8 s (after reaching the lower face)']
            counts.append([arm, script, len(rows)] + [tally.get(k, 0) for k in order]
                          + [sum(1 for v in v5 if v > 0), sum(1 for v in v5 if v >= 6), sum(1 for v in v8 if v > 0), sum(1 for v in v8 if v >= 6)])
            lists.append((arm, script, rows))
    print(table(['arm', 'drive', 'rides that stood', 'reached the lower face (labelled), then fell', 'no label: fell in the first second', 'no label: fell at the top within 3 s',
                 'no label: fell on the face within 3 s', 'no label: rode the face, fell after 3 s', 'no label: stood 8 s', 'labelled and stood 8 s', 'standing at tS 5', '… at 6 m/s or more', 'standing at tS 7.9', '… at 6 m/s or more'], counts))
    print()
    for arm, script, rows in lists:
        print(f'**{arm}, `{script}`**\n')
        print(table(['seed', 'wave', 'what became of it', 'label tS', 'fell tS', 'last standing: share', 'm ahead', 'vW', 'θ °', 'bank °', 'rail °',
                     'θ at tS 1.5', 'θ at tS 2.0', 'lowest share', 'vW at tS 5', 'vW at tS 7.9'], rows))
        print()


if __name__ == '__main__':
    main()
