"""3.8p: a quick report's rides against the braced baseline, every field of every ride (rule 9 by identity).

usage: python3 -I quickcmp.py <report out dir> [<baseline json>]   (default docs/research/stability/baseline-quick.json)
"""
import json
import sys

run_dir = sys.argv[1]
base_path = sys.argv[2] if len(sys.argv) > 2 else 'docs/research/stability/baseline-quick.json'
base = {r['id']: r for r in json.load(open(base_path))['rides']}
run = {}
for line in open(f'{run_dir}/rides.jsonl'):
    line = line.strip()
    if line:
        d = json.loads(line)
        run[d['id']] = d
same = [k for k in base if k in run and all(run[k].get(f) == v for f, v in base[k].items())]
diff = [k for k in base if k in run and k not in same]
missing = [k for k in base if k not in run]
print(f'{run_dir}: {len(same)} of {len(base)} rides identical on every baseline field; differ {diff}; missing {missing}')
for k in diff[:5]:
    print('  ', k, {f: (base[k][f], run[k].get(f)) for f in base[k] if run[k].get(f) != base[k][f]})
