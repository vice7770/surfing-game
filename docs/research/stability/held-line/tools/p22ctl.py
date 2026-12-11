"""3.9q phase 22 (REGISTRATION.md amendment AE.5): the controls and the option's reach. Read only.

  equal   <new file> <old file> [oldkinds]: row for row, every key, zero tolerance (`p5lines.py`'s rule: `variant`,
          `variants`, the `done` row's `seconds` and the `control` row's `spinUp` left out). With `oldkinds`, only the rows
          of the kinds the old file holds (the probe has written `lc` rows since phase 13; phase 2's files have none);
          the new file's other kinds are counted and printed.
  reach   <file> <picture> <switch>: every `weights` row's `weights.picture` is <picture> ('-' for absent), and the
          `built` row's `facePicture` switch was asked and built <switch> ('-' for not asked).

usage: python3 -I p22ctl.py equal <new> <old> [oldkinds]
       python3 -I p22ctl.py reach <file> <picture|-> <on|righting|->
"""
import json
import sys


def rows(path):
    out = []
    for line in open(path):
        if not line.strip():
            continue
        d = json.loads(line)
        d.pop('variant', None)
        d.pop('variants', None)
        if d.get('kind') == 'done':
            d.pop('seconds', None)
        if d.get('kind') == 'control':
            d.pop('spinUp', None)
        out.append(d)
    return out


what = sys.argv[1]
if what == 'equal':
    a, b = rows(sys.argv[2]), rows(sys.argv[3])
    extra = ''
    if len(sys.argv) > 4 and sys.argv[4] == 'oldkinds':
        kinds = {d.get('kind') for d in b}
        left = {}
        for d in a:
            if d.get('kind') not in kinds:
                left[d.get('kind')] = left.get(d.get('kind'), 0) + 1
        a = [d for d in a if d.get('kind') in kinds]
        extra = f'; on the old file\'s kinds only, the new file\'s other rows left out: {left}'
    bad = None
    if len(a) != len(b):
        bad = f'rows {len(a)} vs {len(b)}'
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            bad = (bad or '') + f' first at row {i} ({x.get("kind")}, wave {x.get("wave")}, {x.get("script")}, tS {x.get("tS")}): ' \
                + ', '.join(f'{k} {x.get(k)!r} vs {y.get(k)!r}' for k in keys[:4])
            break
    print(f'{sys.argv[2]} against {sys.argv[3]}: {"EQUAL" if bad is None else "NOT EQUAL: " + bad}: {len(a)} rows{extra}')
elif what == 'reach':
    path, pic, sw = sys.argv[2], sys.argv[3], sys.argv[4]
    want_pic = None if pic == '-' else pic
    n_w = bad_w = 0
    built = None
    for d in rows(path):
        if d.get('kind') == 'weights':
            n_w += 1
            if (d.get('weights') or {}).get('picture') != want_pic:
                bad_w += 1
        if d.get('kind') == 'built':
            built = (d.get('switches') or {}).get('facePicture')
    ok_b = (built is None) if sw == '-' else (built is not None and built.get('asked') == sw and built.get('built') == sw)
    print(f'{path}: weights rows {n_w}, picture not {want_pic!r}: {bad_w}; built facePicture {built}: {"ok" if ok_b else "WRONG"}')
else:
    raise SystemExit(__doc__)
