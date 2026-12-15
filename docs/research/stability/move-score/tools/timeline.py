"""The middle ride of each move over time: what the board and the body do after the input, medians over the rides still up.
usage: python3 -I tools/timeline.py <runs folder> [moves, comma separated] [variant]"""
import importlib.util
import os
import sys

spec = importlib.util.spec_from_file_location('score', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'score.py'))
S = importlib.util.module_from_spec(spec)
spec.loader.exec_module(S)
COLUMNS = [('px', 'stick', 1), ('LN', 'lean', 0), ('RL', 'tilt', 0), ('H', 'points', 0), ('rate', 'turn/s', 0), ('ff', 'face', 2), ('aoc', 'ahead', 1), ('vW', 'speed', 1), ('hb', 'body', 2), ('res', 'reserve', 2)]


def main():
    data, made, _ = S.score(f"{sys.argv[1]}/{sys.argv[3] if len(sys.argv) > 3 else 'A'}")
    names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(data)
    print('Degrees, + toward the open side; face 0 the trough, 1 the crest; ahead of the crest, m; speed through the water, m/s; body over the deck, m.')
    for name in names:
        rides = [made[(name, r['seed'], r['wave'])] for r in data[name]['rows']]
        print(f"\n{S.REAL['names'][name]}\n{'s':>5}{'up':>4}" + ''.join(f'{w:>9}' for _, w, _ in COLUMNS))
        for i in range(54, round((data[name]['move']['end'] + 1) * 60) + 1, 12):
            up = [r for r in rides if r.at(i / 60, 'H') is not None]
            if up:
                print(f'{i / 60:5.1f}{len(up):4d}' + ''.join(f"{S.med([r.at(i / 60, k) for r in up]):9.{d}f}" for k, _, d in COLUMNS))
        print('fell at, s:', ', '.join(f"{v:.1f}" for v in sorted(r['fell'] for r in data[name]['rows'] if r['fell'] is not None)) or 'none')


main()
