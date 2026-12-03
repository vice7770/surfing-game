"""3.8q (3.8n's, copied unchanged): 3.8n (3.8k's, copied unchanged): every regression line of a full report against the braced baseline, with the rows that explain it.
Big rides: the 1 s bench's rows of the same ride (b1, the report's own drive; the arm's folder and the reference's), else the
report's own `f` rows; test-wave and Medium rides: the report's `f` rows of the arm and of the reference run.
Per ride and arm: the fall (cause, time), the lowest reserve and when; at the release (tS 2.0), +0.25 and +0.5 s: the course
toward the steer since tS 1.0 (the `f` row's `crs`, world deg) or, on the bench, H (the `o` row's `hdg`) with the board's roll
and the body's bank (deg); the speed through the water (vW or vS, m/s); the largest |roll| after the release; the binding term
at the fall (`lim`).

usage: python3 -I regs.py <run rides.jsonl> <baseline json> <run dir> <reference run dir> [<bench arm dir> <bench ref dir>]
"""
import json
import os
import sys

run = {json.loads(l)['id']: json.loads(l) for l in open(sys.argv[1])}
base = {r['id']: r for r in json.load(open(sys.argv[2]))['rides']}
run_dir, ref_dir = sys.argv[3], sys.argv[4]
bench = sys.argv[5:7] if len(sys.argv) > 6 else None


def regressions():
    out = []
    for k, b in base.items():
        c = run.get(k)
        if not c:
            continue
        lasted = b['stood'] and not b['fell'] and not b['cut']
        if lasted and (not c['stood'] or c['fell']):
            out.append((k, 'lasting ride lost'))
        if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - 0.1:
            out.append((k, f"lowest reserve {c['lowest']:.3f} against {b['lowest']:.3f}"))
        if b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - 0.25 and c['cause'] == 'balance':
            out.append((k, f"falls sooner, {c['fellAt']:.2f} against {b['fellAt']:.2f} s"))
    return out


def file_of(d, k):
    g, rest = k.split(':')[0], k.split(':')[1:]
    if g in ('big', 'med'):
        return f'{d}/{g}_s{rest[0][1:]}.jsonl', rest[1][1:], ':'.join(rest[2:])
    return f"{d}/{k.replace(':', '_')}.jsonl", None, ':'.join(rest)


def rows(d, k, kinds=('f',)):
    path, wave, script = file_of(d, k)
    out = {}
    if not os.path.exists(path):
        return out
    for line in open(path):
        if not line.startswith(tuple('{"kind":"%s"' % x for x in kinds)):
            continue
        r = json.loads(line)
        if (wave is not None and (str(r.get('wave')) != wave or r.get('script') != script)):
            continue
        out.setdefault(round(r['tS'] * 60), {}).update({('o.' + a if r['kind'] == 'o' else a): v for a, v in r.items()})
    return out


def describe(rs, k, lab):
    if not rs:
        return '(no rows)'
    side = 1 if k.endswith('left') else -1 if k.endswith('right') else 1
    first = rs.get(60)
    parts = []
    for t in (2.0, 2.25, 2.5):
        r = rs.get(round(t * 60))
        if r is None:
            parts.append(f'{t:.2f}: off')
            continue
        if 'o.hdg' in r and first and 'o.hdg' in first:
            H = side * ((r['o.hdg'] - first['o.hdg'] + 180) % 360 - 180)
            parts.append(f"{t:.2f}: H {H:5.1f} roll {r['o.roll']:5.1f} bank {r['o.bank']:5.1f} vS {r['o.vS']:5.2f}")
        else:
            c = side * ((r['crs'] - first['crs'] + 180) % 360 - 180) if first else float('nan')
            parts.append(f"{t:.2f}: course {c:5.1f} vW {r['vW']:5.2f}")
    after = [abs(r['o.roll']) for n, r in rs.items() if n > 120 and 'o.roll' in r]
    low = min(((r['res'], n) for n, r in rs.items() if 'res' in r and r.get('at', 1) and n >= 0), default=(float('nan'), 0))
    last = max((n for n, r in rs.items() if r.get('at', 1)), default=None)
    fate = 'lasts' if not lab['fell'] else f"{lab['cause']} {lab['fellAt']:.2f}"
    return (f"{fate}; lowest {lab['lowest']} (rows {low[0]:.3f} at {low[1] / 60:.2f}); "
            + '; '.join(parts) + (f'; max |roll| after REL {max(after):.1f}' if after else '')
            + (f"; at the last frame: lim {rs[last].get('lim')} vW {rs[last].get('vW')}" if last is not None else ''))


for k, why in regressions():
    print(f'- {k}: {why}')
    for name, d, lab in (('arm', run_dir, run[k]), ('ref', ref_dir, base[k])):
        rs = rows(d, k)
        if bench and k.startswith('big:'):
            bd = bench[0] if name == 'arm' else bench[1]
            o = rows(bd, k, ('f', 'o'))
            rs = o or rs
        print(f'    {name}: {describe(rs, k, lab)}')
