"""3.9j: the tap's rows (`hold-tap.ts`) in a multi-variant bench process, mapped to their variant and wave (REGISTRATION.md
§2), and the face per arm (§4, W1b's `speed` definitions).

usage: python3 -I tap.py <tap file (.tap.jsonl)> <OUT_DIR of the job> <seed> [--group big]

The job's variants and scripts come from its variant folders' `control` rows (`variants`, `scripts`: V and S, the twin
included). The tap numbers sessions in the order of their first step; the probe places V x S sessions a wave (variant outer,
script inner) and steps a new wave's sessions first, in that order. So for tap id n: wave = n // (V*S) + 1, variant =
variants[(n % (V*S)) // S], script = scripts[n % S] (the tap's own `script` must equal it).
Checks (a mismatch stops the reader): the stand row's sea time `t` equals the variant's `summary.standSea` (3 decimals) for
the same wave and script; the tap's ground speed |(vx, vz)| equals the variant's f row `vG` at the same tS within 2e-3 on
every sampled frame present in both.
Then per variant and drive, at tS 1-5 (p50 (n)): the share of the local wave height, the nearest break along the crest
(min of `plus`, `minus`; "none" counted), and the rides in the white.
"""
import json
import os
import statistics as stt
import sys

tap_path, out_dir, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
GROUP = sys.argv[sys.argv.index('--group') + 1] if '--group' in sys.argv else 'big'
STEP = 1 / 60


def rows(p):
    with open(p) as f:
        return [json.loads(line) for line in f if line.strip()]


# the variants, from any variant folder's control row
controls = {}
for root, dirs, files in os.walk(out_dir):
    if f'{GROUP}_s{seed}.jsonl' in files:
        with open(os.path.join(root, f'{GROUP}_s{seed}.jsonl')) as f:
            c = json.loads(f.readline())
        controls[c['variant']] = (os.path.join(root, f'{GROUP}_s{seed}.jsonl'), c)
any_c = next(iter(controls.values()))[1]
variants, scripts = any_c['variants'], any_c['scripts']
V, S = len(variants), len(scripts)
tap = [r for r in rows(tap_path) if 'id' in r]
if not tap:
    sys.exit('no tap rows')

files = {}
for v in variants:
    if v not in controls:
        sys.exit(f'variant {v}: no folder with {GROUP}_s{seed}.jsonl under {out_dir}')
    rr = rows(controls[v][0])
    files[v] = {
        'stand': {(r['wave'], r['script']): r.get('standSea') for r in rr if r.get('kind') == 'summary'},
        'f': {(r['wave'], r['script'], round(r['tS'] * 60)): r for r in rr if r.get('kind') == 'f' and r.get('ph') == 'standing'},
    }

checked = {'stand': 0, 'vg': 0}
table = {}
for r in tap:
    n = r['id']
    wave, variant, script = n // (V * S) + 1, variants[(n % (V * S)) // S], scripts[n % S]
    if r['script'] != script:
        sys.exit(f'tap id {n}: script {r["script"]} but the order gives {script}')
    fv = files[variant]
    if r.get('stand'):
        want = fv['stand'].get((wave, script))
        if want is None or abs(round(r['t'], 3) - want) > 1e-3:
            sys.exit(f'tap id {n} ({variant} w{wave} {script}): stand at {r["t"]}, the probe says {want}')
        checked['stand'] += 1
        continue
    if r.get('end'):
        continue
    f = fv['f'].get((wave, script, round(r['tS'] * 60)))
    if f is not None:
        if abs((r['vx'] ** 2 + r['vz'] ** 2) ** 0.5 - f['vG']) > 2e-3:
            sys.exit(f'tap id {n} ({variant} w{wave} {script}) tS {r["tS"]}: speed {(r["vx"] ** 2 + r["vz"] ** 2) ** 0.5:.3f} vs vG {f["vG"]}')
        checked['vg'] += 1
    for t in (1, 2, 3, 4, 5):
        if abs(r['tS'] - t) <= STEP / 2 + 1e-6:
            sides = [x for x in (r.get('plus'), r.get('minus')) if x is not None]
            drive = 'his way' if script.startswith('hisway') else script
            c = table.setdefault((variant, drive, t), {'share': [], 'near': [], 'none': 0, 'white': 0, 'n': 0})
            c['n'] += 1
            if r.get('share') is not None:
                c['share'].append(r['share'])
            if sides:
                c['near'].append(min(sides))
            else:
                c['none'] += 1
            c['white'] += 1 if r.get('inWhite') else 0

print(f'{tap_path}: V {V} ({", ".join(variants)}), S {S}; checks: {checked["stand"]} stands at the probe\'s standSea, {checked["vg"]} frames with the tap\'s speed = vG')


def p50(xs, n=2):
    return f'{stt.median(xs):.{n}f}' if xs else '-'


print('| variant | drive | tS | n | share of the local height p50 | nearest break p50 (m) | no break within 80 m | in the white |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for (v, d, t), c in sorted(table.items()):
    print(f"| {v} | {d} | {t} | {c['n']} | {p50(c['share'])} | {p50(c['near'], 1)} | {c['none']} | {c['white']} |")
