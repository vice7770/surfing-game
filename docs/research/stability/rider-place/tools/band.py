"""3.8y: the lab's band (REGISTRATION.md §2) and the agreement check (§1).

usage: python3 -I band.py <rows.jsonl> [--json <band.json>] [--check]
  A place *holds* a cell when it is not lost over the 8 s hold; it *pulls* when it holds with G >= 0.9. The band B is the
  places that pull, the wider band H the places that hold; each as contiguous pieces (0.05 m steps), width = places x 0.05.
  --check: the agreement with 3.8x's published rows (-0.30: 38x/lab/off.jsonl; -0.15 and 0.00: 38x/labD/off-0.15.jsonl,
  off0.jsonl) on G (to 0.001) and the loss time (to 0.02 s), and the proof row.
"""
import json
import sys

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
PULL = 0.9
STEP = 0.05


def pieces(zs):
    zs = sorted(zs)
    out = []
    for z in zs:
        if out and abs(z - out[-1][-1] - STEP) < 1e-6:
            out[-1].append(z)
        else:
            out.append([z])
    return [[p[0], p[-1]] for p in out]


def load(path):
    cells, proof = {}, None
    for line in open(path):
        d = json.loads(line)
        if d['kind'] == 'proof':
            proof = d
        elif d['kind'] == 'cell':
            cells[(d['v'], d['rail'], round(d['z'], 2))] = d
    return cells, proof


def line_band(cells, v, rail, zs, ps):
    """Amendment A: the band carried onto the lab's own load lines (`e.Gz`, the hold's first 0.5 s, less L/2); each piece
    from its lowest place's line to its highest's, each end widened by half the gap to the neighbouring place's line (half
    the cell's mean gap at the grid's end). Margins included."""
    line = {z: cells[(v, rail, z)]['e']['Gz'] - 0.889 for z in zs if cells[(v, rail, z)]['e'].get('Gz') is not None}
    gaps = [abs(line[b] - line[a]) for a, b in zip(zs, zs[1:]) if a in line and b in line]
    mg = sum(gaps) / len(gaps) if gaps else 0.0
    out = []
    for lo, hi in ps:
        inside = [line[z] for z in zs if lo - 1e-9 <= z <= hi + 1e-9 and z in line]
        if not inside:
            continue
        below = round(lo - STEP, 2)
        above = round(hi + STEP, 2)
        a = min(inside) - (abs(line[lo] - line[below]) / 2 if below in line else mg / 2)
        b = max(inside) + (abs(line[above] - line[hi]) / 2 if above in line else mg / 2)
        out.append([round(a, 4), round(b, 4)])
    return out


def bands(cells):
    out = {}
    for v, rail in sorted({(k[0], k[1]) for k in cells}):
        zs = sorted(k[2] for k in cells if k[0] == v and k[1] == rail)
        hold = [z for z in zs if not cells[(v, rail, z)]['lost']]
        pull = [z for z in hold if cells[(v, rail, z)]['G'] >= PULL]
        out[f'{v}|{rail}'] = {'v': v, 'rail': rail, 'places': zs, 'B': pieces(pull), 'H': pieces(hold),
                             'BG': line_band(cells, v, rail, zs, pieces(pull)), 'HG': line_band(cells, v, rail, zs, pieces(hold)),
                             'Bwidth': round(len(pull) * STEP, 2), 'Hwidth': round(len(hold) * STEP, 2),
                             'Bmid': round(sum(pull) / len(pull), 3) if pull else None, 'Hmid': round(sum(hold) / len(hold), 3) if hold else None}
    return out


def cell_text(d):
    if d['lost']:
        return f"L@{d['lostAfter']:.2f}"
    return f"{d['G']:.3f}{'s' if d['state'] == 'steady' else 'r'}"


def main():
    path = sys.argv[1]
    cells, proof = load(path)
    b = bands(cells)
    zs = sorted({k[2] for k in cells})
    print(f'# {path}: {len(cells)} cells; arm {next(iter(cells.values()))["arm"]}, rider height {next(iter(cells.values()))["riderY"]} m (shape y)')
    print('\n## G by place (s steady, r ringing; L@t lost t s into the hold)\n')
    print('| v, rail | ' + ' | '.join(f'{z:+.2f}' for z in zs) + ' | B (G >= 0.9) | width | H (holds) | width |')
    print('|' + ' --- |' * (len(zs) + 5))
    for key, x in b.items():
        v, rail = x['v'], x['rail']
        row = ' | '.join(cell_text(cells[(v, rail, z)]) if (v, rail, z) in cells else '-' for z in zs)
        fmt = lambda ps: ', '.join(f'{p[0]:+.2f}..{p[1]:+.2f}' for p in ps) or 'none'
        print(f'| {v}, {rail} | {row} | {fmt(x["B"])} | {x["Bwidth"]:.2f} | {fmt(x["H"])} | {x["Hwidth"]:.2f} |')
    print('\n## Amendment A: the bands carried onto the lab\'s load lines (Gz - 0.889, the hold\'s first 0.5 s; margins included)\n')
    print('| v, rail | B on the load line | H on the load line |')
    print('| --- | --- | --- |')
    for key, x in b.items():
        f2 = lambda ps: ', '.join(f'{p[0]:+.3f}..{p[1]:+.3f}' for p in ps) or 'none'
        print(f'| {x["v"]}, {x["rail"]} | {f2(x["BG"])} | {f2(x["HG"])} |')
    print('\n## The place read the game\'s way (z = Cz - L/2; Gz, Lz from the tail less L/2), pitch: straight / hold 0-0.5 s / read window\n')
    print('| v, rail, z | Cz-0.889 | hC | Gz-0.889 st / e / s | Lz-0.889 st / e / s | Gz-Lz e / s | pitch st / e / s |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    half = 0.889
    f = lambda x, k: '-' if x is None or x.get(k) is None else f'{x[k] - half:+.3f}'
    for (v, rail, z), d in sorted(cells.items()):
        s = d.get('s')
        gl = lambda x: '-' if x is None or x.get('Gz') is None or x.get('Lz') is None else f"{x['Gz'] - x['Lz']:+.3f}"
        pt = lambda x: '-' if x is None or x.get('pitch') is None else f"{x['pitch']:.1f}"
        print(f"| {v}, {rail}, {z:+.2f} | {d['st']['Cz'] - half:+.3f} | {d['st']['hC']:.3f} | {f(d['st'], 'Gz')} / {f(d['e'], 'Gz')} / {f(s, 'Gz')} | {f(d['st'], 'Lz')} / {f(d['e'], 'Lz')} / {f(s, 'Lz')} | {gl(d['e'])} / {gl(s)} | {pt(d['st'])} / {pt(d['e'])} / {pt(s)} |")
    print('\n## The pull\'s rise (G from the path\'s turn at 0.1, 0.25, 0.5, 1, 2 s after the rail is reached)\n')
    print('| v, rail, z | 0.1 | 0.25 | 0.5 | 1 | 2 | steady |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    for (v, rail, z), d in sorted(cells.items()):
        rs = d['rise']
        g = lambda k: '-' if rs.get(k) is None else f'{rs[k]:.2f}'
        print(f"| {v}, {rail}, {z:+.2f} | {g('G0.1')} | {g('G0.25')} | {g('G0.5')} | {g('G1')} | {g('G2')} | {cell_text(d)} |")
    if proof:
        print('\n## The proof row (the lab, one frame)\n')
        print(json.dumps(proof))
        print(f"alongOf(world) = {proof['alongOf']} = z {proof['z']}; Cz - L/2 = {proof['Cz'] - proof['L'] / 2:.6f}")
    if '--check' in sys.argv:
        print('\n## The agreement with 3.8x\'s published rows\n')
        ref = {}
        for p, z in ((f'{S}/38x/lab/off.jsonl', -0.30), (f'{S}/38x/labD/off-0.15.jsonl', -0.15), (f'{S}/38x/labD/off0.jsonl', 0.0)):
            for line in open(p):
                d = json.loads(line)
                ref[(d['v'], d['rail'], z)] = d
        n = worst = 0
        for key, d in sorted(cells.items()):
            if key not in ref:
                continue
            e = ref[key]
            n += 1
            same = d['lost'] == e['lost'] and (abs(d['lostAfter'] - e['lostAfter']) <= 0.02 if d['lost'] else abs(d['G'] - e['G']) <= 0.001)
            worst += 0 if same else 1
            print(f"{key}: lab {cell_text(d)} vs 3.8x {cell_text(e)} {'=' if same else 'DIFFER'}")
        print(f'{n} cells compared, {worst} differ')
    if '--json' in sys.argv:
        json.dump(b, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)


main()
