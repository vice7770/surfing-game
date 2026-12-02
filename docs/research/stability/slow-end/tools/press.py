"""3.8f: the press table (REGISTRATION §2.3). N = his way's first frame with the stance input on, in frames after the
stand (round(tS * 60)), per seed and wave, from the reference full reports: 3.8d's switch-off (today) and 3.8a's
switch-on (braced). usage: python3 -I press.py <out.json>"""
import json
import sys

NEW = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
OLD = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
REF = {'today': f'{NEW}/38d/full-off', 'braced': f'{OLD}/38a/full-on'}
table = {}
for variant, d in REF.items():
    t = {}
    for seed in (1, 2, 3):
        for line in open(f'{d}/med_s{seed}.jsonl'):
            r = json.loads(line)
            if r.get('kind') == 'f' and r.get('script') == 'hisway' and r.get('sc') == 1:
                t.setdefault(f'{seed}:{r["wave"]}', round(r['tS'] * 60))
    table[variant] = t
json.dump(table, open(sys.argv[1], 'w'), indent=1, sort_keys=True)
for v, t in table.items():
    print(v, len(t), dict(sorted(t.items())))
print('same table both variants:', table['today'] == table['braced'])
