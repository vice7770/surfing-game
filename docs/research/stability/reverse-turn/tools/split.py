"""3.8o: where a reversal first parts from the release (README §3.3). For each reversal ride, the first frame after t_rev
at which any of its f, o, w, b rows differs from 3.8l's release-only ride on the same wave (`:left` for `:rev`, `:right` for
`:revR`) on a field other than the stick (`st`), its want (`o.want`) and the script's name, and the fields that differ first.

usage: python3 -I split.py <this round's variant folder> <3.8l variant folder>
"""
import collections
import json
import statistics as st
import sys

TWIN = {'none:rev': 'none:left', 'compress:rev': 'compress:left', 'crouch:rev': 'crouch:left',
        'none:revR': 'none:right', 'compress:revR': 'compress:right', 'crouch:revR': 'crouch:right'}
KINDS = ('f', 'o', 'w', 'b')
# The stick itself, the script's name and the stick's own want (`o.want`, the steer × RAIL_RANGE read out) are not the ride's state.
IGNORE = ('st', 'script', 'want')


def rows(path, scripts):
    out = collections.defaultdict(dict)
    for line in open(path):
        if not line.startswith('{"kind":"') or line[10:11] != '"' or line[9:10] not in KINDS:
            continue
        d = json.loads(line)
        if d.get('script') not in scripts:
            continue
        out[(d['script'], d['wave'])][(round(d['tS'] * 60), d['kind'])] = d
    return out


res = collections.defaultdict(list)
fields = collections.defaultdict(collections.Counter)
for s in (1, 2, 3):
    mine = rows(f'{sys.argv[1]}/big_s{s}.jsonl', set(TWIN))
    ref = rows(f'{sys.argv[2]}/big_s{s}.jsonl', set(TWIN.values()))
    for (script, wave), fr in mine.items():
        s1 = -1 if script.endswith('revR') else 1
        other = ref.get((TWIN[script], wave), {})
        ticks = sorted({k[0] for k in fr})
        t_rev = None
        for a, b in zip(ticks, ticks[1:]):
            if fr.get((a, 'f'), {}).get('st') == s1 and fr.get((b, 'f'), {}).get('st') == -s1:
                t_rev = a
                break
        if t_rev is None:
            continue
        split = None
        for tick in ticks:
            if tick <= t_rev:
                continue
            for kind in KINDS:
                a, b = fr.get((tick, kind)), other.get((tick, kind))
                if a is None and b is None:
                    continue
                diff = [k for k in set(a or {}) | set(b or {}) if k not in IGNORE and (a or {}).get(k) != (b or {}).get(k)]
                if diff:
                    split = tick
                    for k in diff:
                        fields[script.split(':')[0]][f'{kind}.{k}'] += 1
                    break
            if split is not None:
                break
        stance = script.split(':')[0]
        res[stance].append(None if split is None else (split - t_rev) / 60)
for stance, xs in res.items():
    got = [x for x in xs if x is not None]
    print(f'{stance}: first difference after t_rev {st.median(got):.3f} s median [{min(got):.3f}, {max(got):.3f}] over {len(got)} rides ({len(xs) - len(got)} never differ)')
    print('   fields that differ first: ' + ', '.join(f'{k} {n}' for k, n in fields[stance].most_common(12)))
