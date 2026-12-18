"""Reproduce the bottom-turn target screen and the longer paired follow-ups."""
import sys
from flow_check import trials
from wave import script, save, here

# The smaller targets were a second search after inspecting the first one.
# Check seed 5 before searching any more of its lines.
SCANS = [
    ('entry', (4,1,'in'), range(46,63,2)),
    ('entry', (4,8,'in'), range(46,63,2)),
    ('entry', (1,9,'std'), range(46,63,2)),
    ('shallow', (4,8,'in'), range(34,45,2)),
    ('shallow', (4,8,'adj'), range(34,45,2)),
    ('shallow', (1,9,'std'), range(34,45,2)),
    ('long', (5,1,'in'), [44,54,55,65]),
    ('long', (4,8,'in'), [44,55]),
    ('long', (4,1,'in'), [54,55]),
    ('explore', (5,1,'in'), range(30,44,2)),
]


def screen(tag, key, targets, reuse):
    seed, wave, track = key
    name = f'{tag}-{seed}-{wave}-{track}'
    drives = {script(.2, t, 'R'): t for t in targets}
    paired = tag == 'long'
    modes = [('pocket','steep')]
    if paired:
        modes.append(('original','steep'))
    duration = 2.65 if paired or tag == 'explore' else 2.1
    for side, _, drive, _, ride, fields in trials(
            key, name, modes, drives, {}, reuse, duration=duration):
        first = ride and ride['rows'][0]
        later = ride['rows'][14] if ride and len(ride['rows'])>14 else None
        if duration > 2.5:
            assert fields['fall'] is not None or later
        yield dict(test=tag, seed=seed, wave=wave, lineup=track, target=drives[drive],
                   side=side, heading=first and first[0], roll=first and first[5],
                   pitch=first and first[15], exit25=later and later[14], **fields)


if __name__ == '__main__':
    rows = []
    for tag, key, targets in SCANS:
        if len(sys.argv)>2 and key[:2]!=tuple(map(int,sys.argv[1:3])):
            continue
        rows.extend(screen(tag, key, targets, '--reuse' in sys.argv))
    if len(sys.argv)<=2:
        assert len(rows)==68
        save(here/'line-survey.csv', rows)
