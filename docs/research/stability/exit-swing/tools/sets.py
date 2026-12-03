"""3.8w: the sets of REGISTRATION.md §1, loaded with a cache."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from rows import S, load

B1 = ('compress:left', 'compress:right')
M8 = ('hisway:left', 'hisway:right')
O36 = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'


def _want(scripts):
    return [f'"script":"{s}"' for s in scripts]


def arm(folder, group, seeds, scripts, tag):
    return load(folder, group, seeds, keep=lambda s: s in scripts, tag=tag, want=_want(scripts))


SETS = {
    'U-m8': (('A0', f'{S}/38v/ref/m8/A0'), ('U3', f'{S}/38v/ref/m8/U3'), 'med', (1, 2, 3), M8, 'braced'),
    'V-m8': (('Ad', f'{S}/38v/ref/m8/Ad'), ('Pd', f'{S}/38v/runs/m8/Pd'), 'med', (1, 2, 3), M8, 'dry'),
    'U-b1': (('A0', f'{S}/38v/ref/b1/A0'), ('U3', f'{S}/38v/ref/b1/U3'), 'big', (1, 2, 3), B1, 'braced'),
    'V-b1': (('Ad', f'{S}/38v/ref/b1/Ad'), ('Pd', f'{S}/38v/runs/b1/Pd'), 'big', (1, 2, 3), B1, 'dry'),
    'H-b1': (('A0', f'{S}/38v/runs/h/b1/A0'), ('P', f'{S}/38v/runs/h/b1/P'), 'big', (4, 5), B1, 'braced'),
    # the checks (REGISTRATION.md §1): their own bases; no `r` row in these probes (the deck's roll by source is absent)
    'D-b1': (('braced', f'{S}/38d/runs/braced38a'), ('M', f'{S}/38d/runs/M'), 'big', (1, 2, 3), B1, 'braced (3.8a)'),
    'W-b1': (('A0', f'{S}/38m/runs/b1/A0'), ('A1', f'{S}/38m/runs/b1/A1'), 'big', (1, 2, 3), B1, 'braced (3.8m)'),
    'B-36u': (('off', f'{O36}/36t/scr/off'), ('B', f'{O36}/36u/scr/B'), 'big', (1, 2, 3), B1, 'shipped Nov-29 (3.6u)'),
}


def get(name):
    (bn, bf), (an, af), group, seeds, scripts, legs = SETS[name]
    base = arm(bf, group, seeds, scripts, f'{name}-{bn}')
    armr = arm(af, group, seeds, scripts, f'{name}-{an}')
    return bn, base, an, armr, legs
