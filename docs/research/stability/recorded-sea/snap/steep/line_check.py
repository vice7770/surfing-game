"""Find how tightly the bottom-turn release and the return to shore must be timed."""
import sys
from flow_check import trials
from wave import script, records, source, save, here


def probe(tag, key, targets, variants, reuse):
    seed, wave, track = key
    name = f'{tag}-{seed}-{wave}-{track}'
    drives = {script(.2, t, 'R'): t for t in targets}
    timing = {side+'/steep': values for side, values in variants.items()}
    for side, mode, drive, _, ride, fields in trials(
            key, name, [(s,'steep') for s in variants], drives, {}, reuse, duration=2.65, timing=timing):
        start = next((r for r in records(source(name,seed,side,mode),'site') if r['script']==drive), {})
        first = ride and ride['rows'][0]
        later = ride['rows'][14] if ride and len(ride['rows'])>14 else None
        if start:
            assert start['tick'] == start['crossed'] + variants[side].get('delay',0)
            if 'release' in variants[side]:
                assert start['released'] == variants[side]['release']
            assert fields['fall'] is not None or later
        yield dict(seed=seed, wave=wave, lineup=track, target=drives[drive], side=side,
                   released=start.get('released'), crossed=start.get('crossed'),
                   age=round(start['age'],4) if start else None,
                   heading=first and first[0], roll=first and first[5], pitch=first and first[15],
                   exit25=later and later[14], **fields)


def timing_test(key, target, reuse):
    base, = probe('centre', key, [target], {'pocket':{}}, reuse)
    print(base, flush=True)
    release = base['released']
    assert release and base['up'] and base['exit'] >= base['speed']
    yield base
    variants = {f'release{d:+}': dict(release=release+d) for d in (-3,-1,0,1,3)}
    variants.update({f'delay{d}': dict(delay=d) for d in (1,3,6)})
    for row in probe('timing', key, [target], variants, reuse):
        if row['side']=='release+0':
            assert {**row,'side':'pocket'} == base
        print(row['wave'], row['side'], row['released'], row['order'], row['fall'], row['exit'], row['exit25'], flush=True)
        yield row


if __name__ == '__main__':
    data = []
    for wave, target in [(8,44), (1,54)]:
        data.extend(timing_test((4,wave,'in'), target, '--reuse' in sys.argv))
    save(here/'line-timing.csv', data)
