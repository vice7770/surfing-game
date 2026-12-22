"""Audit matched live rides and recount the compact archive without the solver."""
import gzip
import json
import sys
from collections import Counter

from lineup import GRID
from lineup_review import check_csv, rounded
from live_snap import BUTTONS, GAME, TRANSFER, transfer_arms, variants
from readers import verify
from wave import here, records, script, source


def collect(stage, seed, waves, drives, actions, *, side='stock'):
    path = source(stage+str(seed), seed, side, 'steep')
    config, = records(path, 'control')
    opts = config['riderOptions']
    assert opts.get('snapFace') == ('keep' if side == 'keep' else None)
    assert opts['waterPicture'] == 'face' and opts.get('backFoot') is None
    done, = records(path, 'done')
    info, = records(path, 'sea')
    assert done['waves'] == max(waves) and info['seed'] == seed
    legacy = stage == 'channel' or (stage == 'game' and seed == 6)
    assert info['spread'] == (150 if legacy else 600)
    def by(kind, fields):
        rows = list(records(path, kind))
        result = {tuple(r[k] for k in fields): r for r in rows}
        assert len(result) == len(rows)
        return result
    sites = by('site', ('wave', 'script'))
    summaries = by('summary', ('wave', 'script'))
    rides = by('press', ('wave', 'script', 'id'))
    for wave in waves:
        for climb, target in drives:
            key = wave, script(climb, target, 'R')
            summary = summaries.get(key)
            if not summary:
                summary, = [v for k, v in summaries.items() if k[0] == wave]
                assert summary['pop'] is None and summary['stand'] is None
            site = sites.pop(key, None)
            group = []
            if site:
                assert site['valid'] and site['theta'] >= 45 and site['aoc'] >= 0
                assert site['slope'] >= 35 and site['zdeg'] > 0 and site['tick'] == site['crossed']
                if (*key, 'tick80') in rides:
                    group = [rides.pop((*key, a['id'])) for a in actions]
                    parent = rides.pop((*key, 'parent'))
                    assert parent == dict(group[0], id='parent')
                    if stage == 'aligned':
                        for ride in group:
                            ride['support'] = [x[:17] for x in ride['support']]
                else:
                    assert summary['cause'] and round(60*summary['fell']) == site['tick']
            yield dict(stage=stage, seed=seed, wave=wave, climb=climb, target=target,
                       placed=summary['placed'], stand=summary['stand'], miss=summary['cause'],
                       site=site, rides=group)
    assert not sites and not rides


def game_pairs(seed, wave, drives):
    # Both versions start prone in separate sessions with their own URL
    # options. Require the no-button trajectories to match to the final step.
    def trial(side):
        return collect('game', seed, [wave], drives, BUTTONS, side=side)
    for old, new in zip(trial('stock'), trial('keep'), strict=True):
        candidate = new.pop('rides')
        baseline = old.pop('rides')
        assert old == new and len(baseline) == len(candidate)
        if baseline:
            assert baseline[0] == candidate[0]
            baseline = [baseline[0], baseline[1], dict(candidate[1], id='face'),
                        baseline[2], dict(candidate[2], id='face37')]
        yield dict(old, rides=baseline)


def collect_all():
    drives = [(c, g) for c in GRID for g in GRID[c]]
    for seed in (4, 6, 11):
        yield from collect('aligned', seed, range(1, 5), drives, variants()[:2])
    for seed, selected in TRANSFER.items():
        yield from collect('transfer', seed, [3], selected, transfer_arms())
    yield from collect('channel', 6, [2], [(.2, t) for t in (54, 55, 56)], variants())
    wide = [(t, g) for t in (0, .2, .5) for g in (44, 50, 52, 55, 60)]
    for seed in (7, 8, 12, 13):
        yield from collect('wider', seed, range(1, 5), wide, transfer_arms())
    for seed, (wave, drives) in GAME.items():
        yield from game_pairs(seed, wave, drives)


def report(groups):
    with gzip.open(here/'continuity-pairs.jsonl.gz') as f:
        archive = {(g['target'], r['id']): r for g in map(json.loads, f)
                   if g['seed'] == 6 and g['climb'] == .2 for r in g['rides']}
    matches = 0
    aligned = {}
    diagnostics = {}
    repeated = 0
    for g in groups:
        meta = {k: v for k, v in g.items() if k not in ('site','rides')}
        site = g['site'] or {}
        meta.update(order=site.get('tick'), slope=site.get('slope'), released=site.get('released'))
        key = (g['seed'], g['wave'], g['climb'], g['target'])
        if g['stage'] == 'aligned':
            aligned[key] = g
        if g['stage'] == 'transfer':
            old = aligned[key]
            assert g['site'] == old['site']
            assert len(g['rides'][:2]) == len(old['rides'])
            for prev, now in zip(old['rides'], g['rides']):
                assert dict(now, support=[x[:17] for x in now['support']]) == prev
        if g['stage'] in ('channel', 'wider'):
            diagnostics[key] = g
        if g['stage'] == 'game' and key in diagnostics:
            previous = diagnostics[key]
            assert previous['site'] == g['site']
            for r in g['rides']:
                other = next((p for p in previous['rides'] if p['id'] == r['id']), None)
                if other is not None:
                    assert r == other, (key, r['id'])
                    repeated += 1
        if not g['rides']:
            yield rounded(meta)
            continue
        base = g['rides'][0]
        meta.update(reserve=base['trace'][0][3], eligible=base['trace'][0][3] >= .25 and len(base['trace']) == 307)
        for r in g['rides']:
            arm = r['id']
            t, e, s = r['trace'], r['exposure'], r['support']
            assert r['wave'] == g['wave'] and r['script'] == script(g['climb'], g['target'], 'R')
            assert len(s) == len(t) == len(e) == (307 if r['fell'] is None else round(r['fell']*60))
            at = 37 if arm in ('rb37x15', 'face37') else 25 if arm != 'tick80' else 0
            for field in ('trace','exposure','support'):
                assert r[field][:at] == base[field][:at]
            for i, row in enumerate(e):
                # The shared order step precedes the copy's first stick input.
                assert row[4] == (r['side'] if 0 < i < 80 else 0)
                assert row[5] == int(bool(at) and at <= i < at+15)
                assert s[i][1] == 1 and t[i][25] == 1
            if g['stage'] == 'channel' and (g['target'], arm) in archive:
                assert dict(r, support=[x[:17] for x in s]) == archive[g['target'], arm]
                matches += 1
            if arm == 'throw':
                for sample in s[25:33]:
                    assert abs(sample[7] - 100) < 1e-6
            if arm in ('ankle', 'twist', 'ankle+twist'):
                for tick in range(25, 29):
                    for name, col in [('ankle', 6), ('twist', 7)]:
                        if name in arm:
                            assert s[tick][col] == base['support'][tick][col]
            result = verify(r)
            out = dict(arm=arm, fall=r['fell'], test=(r.get('fall') or {}).get('test'),
                       up3=len(t)>180, up306=len(t)==307, noseGate=result['gate'], fin=result['peak'],
                       dwell=result['dwell'], course90=result['own'], snap=result['ok'])
            if len(t)>120:
                out.update(nose2=result['n'][120], course2=result['o'][120], speed2=e[120][3])
            if len(t)>33:
                out.update(bank33=e[33][9], margin33=s[33][9], point33=s[33][13], drift33=s[33][14])
                if len(s[33])>17:
                    out.update(v33=s[33][17], omega33=s[33][18])
            yield rounded(meta | out)
    assert matches == 9, matches
    if any(g['stage'] == 'game' for g in groups):
        # Four arms for each of the three historical entries, five on the new water.
        assert repeated == 17, repeated


if __name__ == '__main__':
    target = here/'live-pairs.jsonl.gz'
    if '--collect' in sys.argv:
        rows = list(collect_all())
        list(report(rows))
        with gzip.GzipFile(target, 'wb', mtime=0) as out:
            for g in rows:
                out.write((json.dumps(g, allow_nan=False, separators=(',', ':'))+'\n').encode())
    with gzip.open(target) as f:
        groups = list(map(json.loads, f))
    results = list(report(groups))
    cols = list(dict.fromkeys(k for row in results for k in row))
    check_csv('live-turns.csv', [{k:r.get(k) for k in cols} for r in results])
    print('Placements and drives', Counter((g['stage'],g['seed']) for g in groups))
    print('Matched parent copies', sum((2 if g['stage']=='game' else 1) for g in groups if g['rides']))
    print('Full-exit controls',Counter((r['stage'], r['seed']) for r in results if r.get('eligible') and r['arm']=='tick80'))
    print('Snaps',sum(bool(r.get('snap')) for r in results))
