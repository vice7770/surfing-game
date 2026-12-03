"""3.8o checks C3 and C4 (REGISTRATION.md §5, §8): C3 the bank ledger's closure, max `cl` over every r row (and the
partition's `sp`, the residual against the game's solve `rs`), with the rows that had substeps solved apart counted; C4 his
way against Compress: `hisway:rev` / `hisway:revR` rows against `compress:rev` / `compress:revR` on the same wave, every
field but the script's name (on Big the trim releases on the first standing frame).

usage: python3 -I checks.py <variant folder> [...]
"""
import json
import sys

for folder in sys.argv[1:]:
    cl = sp = rs = 0.0
    n = apart = 0
    pairs = {}
    for s in (1, 2, 3):
        try:
            f = open(f'{folder}/big_s{s}.jsonl')
        except FileNotFoundError:
            continue
        for line in f:
            if line.startswith('{"kind":"r"'):
                d = json.loads(line)
                n += 1
                cl, sp, rs = max(cl, d['cl']), max(sp, d['sp']), max(rs, d['rs'])
                apart += d['apt'] > 0
            if line.startswith(('{"kind":"f"', '{"kind":"o"', '{"kind":"w"', '{"kind":"b"', '{"kind":"r"')) and ('"script":"hisway:rev' in line or '"script":"compress:rev' in line):
                d = json.loads(line)
                sc = d.pop('script')
                key = (s, d['kind'], d['wave'], round(d['tS'] * 60), sc.endswith('revR'))
                pairs.setdefault(key, {})['h' if sc.startswith('hisway') else 'c'] = d
    eq = sum(1 for v in pairs.values() if 'h' in v and 'c' in v and v['h'] == v['c'])
    print(f'{folder}: C3 r rows {n}, max closure {cl:.2e} rad/s, max partition {sp:.2e} N·m·s, max residual {rs:.2e}; rows with substeps solved apart {apart}')
    print(f'{folder}: C4 his way = Compress on {eq} of {len(pairs)} row keys')
