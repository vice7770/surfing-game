#!/usr/bin/env python3
"""3.9r: the controls of the catch and face drives (REGISTRATION.md section 6, controls 2 and 3, and section 3's A1 identity).
  python3 -I controls2.py catch <d3 dir> <3.9q sl dir> <seed> ...   control 2 (the plain S-line equals 3.9q's), control 3
                                                                   (the snap ride equals its twin until the press), A1 against A0
  python3 -I controls2.py face <A0 file> [<A1 file>]               control 3 per crest, and A1 against A0 per bot
Prints one line per check, never one per row.
"""
import json
import sys
from collections import defaultdict


def rows_of(path, kinds, script=None):
    out = defaultdict(list)
    for line in open(path):
        if line[9:11].strip('"') not in kinds and line[9:12].strip('"') not in kinds:
            continue
        r = json.loads(line)
        if r.get('kind') in kinds and (script is None or r.get('script') == script):
            out[(r['kind'], r.get('wave'))].append(line.rstrip('\n'))
    return out


def catch(d3, q, seeds):
    for seed in seeds:
        for arm in ('A0', 'A1'):
            mine = rows_of(f'{d3}/{arm}/big_s{seed}.jsonl', ('f', 's'), 'hisway:sline')
            theirs = rows_of(f'{q}/{arm}/big_s{seed}.jsonl', ('f', 's'), 'hisway:sline')
            keys = sorted(set(mine) | set(theirs), key=str)
            same = sum(1 for k in keys if mine.get(k) == theirs.get(k))
            n = sum(len(mine.get(k, [])) for k in keys)
            print(f'control 2, seed {seed}, {arm}: {same} of {len(keys)} (kind, wave) groups equal 3.9q\'s byte for byte ({n} rows)')
            # Control 3: the snap ride against its plain twin until the first press.
            path = f'{d3}/{arm}/big_s{seed}.jsonl'
            plain = defaultdict(dict)
            snap = defaultdict(dict)
            press = {}
            for line in open(path):
                r = json.loads(line)
                k = r.get('kind')
                if k == 'ev' and r.get('script') == 'hisway:slinesnap' and r['what'] == 'press':
                    press.setdefault(r['wave'], r['tS'])
                if k in ('f', 'o', 'w') and r.get('script') in ('hisway:sline', 'hisway:slinesnap'):
                    (plain if r['script'] == 'hisway:sline' else snap)[r['wave']][(k, r['tS'])] = line.replace('hisway:slinesnap', 'hisway:sline').rstrip('\n')
            ok = bad = rows = 0
            for wave in sorted(snap):
                t0 = press.get(wave, 1e9)
                keys3 = [key for key in snap[wave] if key[1] < t0 - 1e-9]
                diff = [key for key in keys3 if plain[wave].get(key) != snap[wave][key]]
                rows += len(keys3)
                ok += not diff
                bad += bool(diff)
            print(f'control 3, seed {seed}, {arm}: {ok} of {ok + bad} snap rides equal their plain twin until the press ({rows} rows; {len(press)} rides reach a press)')
        # A1 against A0 on the snap rides.
        a = rows_of(f'{d3}/A0/big_s{seed}.jsonl', ('f', 'w', 'sn'), 'hisway:slinesnap')
        b = rows_of(f'{d3}/A1/big_s{seed}.jsonl', ('f', 'w', 'sn'), 'hisway:slinesnap')
        keys = sorted(set(a) | set(b), key=str)
        same = sum(1 for k in keys if a.get(k) == b.get(k))
        where = []
        evs = defaultdict(list)
        for line in open(f'{d3}/A0/big_s{seed}.jsonl'):
            if line.startswith('{"kind":"ev"'):
                r = json.loads(line)
                if r.get('script') == 'hisway:slinesnap':
                    evs[r['wave']].append((r['tS'], r['what']))
        for k in keys:
            if k[0] == 'f' and a.get(k) != b.get(k):
                la, lb = a.get(k, []), b.get(k, [])
                i = next((n for n in range(min(len(la), len(lb))) if la[n] != lb[n]), min(len(la), len(lb)))
                t = json.loads(la[i])['tS'] if i < len(la) else None
                press = next((e[0] for e in evs[k[1]] if e[1] == 'press'), None)
                rel = next((e[0] for e in evs[k[1]] if e[1] == 'release'), None)
                where.append(f'wave {k[1]}: first difference at {t} s (first press {press}, release {rel})')
        print(f'A1 against A0, seed {seed}, the snap rides: {same} of {len(keys)} (kind, wave) groups equal byte for byte' + ('; ' + '; '.join(where) if where else ''))
        a = rows_of(f'{d3}/A0/big_s{seed}.jsonl', ('f',), 'hisway:sline')
        b = rows_of(f'{d3}/A1/big_s{seed}.jsonl', ('f',), 'hisway:sline')
        keys = sorted(set(a) | set(b), key=str)
        same = sum(1 for k in keys if a.get(k) == b.get(k))
        print(f'A1 against A0, seed {seed}, the plain S-line: {same} of {len(keys)} waves equal (A1 acts on the plain turn back)')


def face(path_a, path_b=None):
    def load(path):
        bots, sn, press = {}, defaultdict(dict), {}
        for line in open(path):
            r = json.loads(line)
            if r.get('kind') == 'bot':
                bots[r['id']] = r
            elif r.get('kind') == 'ev' and r['what'] == 'press':
                press.setdefault(r['id'], r['tS'])
            elif r.get('kind') == 'sn':
                d = dict(r)
                d.pop('id')
                sn[r['id']][r['tS']] = json.dumps(d, sort_keys=True)
        return bots, sn, press
    bots, sn, press = load(path_a)
    twins = defaultdict(dict)
    for i, b in bots.items():
        if b['bot'] in ('sline', 'slinesnap'):
            twins[b['crest']][b['bot']] = i
    ok = bad = 0
    for crest, pair in sorted(twins.items()):
        if len(pair) < 2:
            continue
        t0 = press.get(pair['slinesnap'], 1e9)
        diff = [t for t in sn[pair['slinesnap']] if t < t0 - 1e-9 and sn[pair['sline']].get(t) != sn[pair['slinesnap']][t]]
        ok += not diff
        bad += bool(diff)
    print(f'control 3, {path_a.split("/")[-1]}: {ok} of {ok + bad} snap bots equal their plain twin until the press')
    if path_b:
        bots2, sn2, press2 = load(path_b)
        kinds = defaultdict(lambda: [0, 0, []])
        for i, b in bots.items():
            ts = sorted(set(sn[i]) | set(sn2.get(i, {})))
            first = next((t for t in ts if sn[i].get(t) != sn2.get(i, {}).get(t)), None)
            k = kinds[b['bot']]
            k[0] += first is None
            k[1] += 1
            if first is not None:
                k[2].append(round(first - press.get(i, 1e9), 3) if i in press else None)
        for kind, (same, n, firsts) in sorted(kinds.items()):
            print(f'A1 against A0, {path_b.split("/")[-1]}, {kind}: {same} of {n} bots equal row for row' + (f'; the first difference, seconds after the press: {firsts[:8]}' if firsts else ''))


if sys.argv[1] == 'catch':
    catch(sys.argv[2], sys.argv[3], sys.argv[4:])
else:
    face(*sys.argv[2:4])
