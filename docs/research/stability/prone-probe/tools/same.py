"""3.9i's controls C1 and C2 (REGISTRATION.md §3).

  python3 -I same.py c1 <new.jsonl> <ref.jsonl>
      every row equal, line for line, `control.spinUp` and `done.seconds` aside.
  python3 -I same.py c2 <new.jsonl> <ref.jsonl>
      per script, the new file's stand, f, o, w, b, r, s, summary and sx rows (in order) equal the reference's same-script rows
      of those kinds (the reference's `p` rows and both files' q, control, built, weights and done rows left out); only the
      scripts the new file rides are compared.
"""
import json
import sys

KINDS = {'stand', 'f', 'o', 'w', 'b', 'r', 's', 'summary', 'sx'}


def wall(d):
    if d.get('kind') == 'control':
        d.pop('spinUp', None)
    if d.get('kind') == 'done':
        d.pop('seconds', None)
    return d


def c1(new, ref):
    a = [json.loads(l) for l in open(new)]
    b = [json.loads(l) for l in open(ref)]
    if len(a) != len(b):
        print(f'C1: {len(a)} rows against {len(b)}')
    bad = 0
    for i, (x, y) in enumerate(zip(a, b)):
        if wall(x) != wall(y):
            bad += 1
            if bad <= 3:
                print(f'C1 row {i}: differs ({x.get("kind")})')
    print(f'C1 {new.split("/runs/")[-1]}: {len(a) - bad} of {len(b)} rows equal (wall-time fields aside); {bad} differ')
    return bad == 0 and len(a) == len(b)


def per_script(path):
    out = {}
    for line in open(path):
        d = json.loads(line)
        if d.get('kind') in KINDS:
            out.setdefault(d.get('script'), []).append(d)
    return out


def c2(new, ref):
    a = per_script(new)
    b = per_script(ref)
    ok = True
    for script, rows in a.items():
        other = b.get(script)
        if other is None:
            print(f'C2 {script}: not in the reference')
            ok = False
            continue
        bad = sum(1 for x, y in zip(rows, other) if x != y) + abs(len(rows) - len(other))
        print(f'C2 {new.split("/runs/")[-1]} {script}: {len(rows) - bad} of {len(other)} rows equal ({len(rows)} new)')
        ok = ok and bad == 0
    return ok


if __name__ == '__main__':
    mode, new, ref = sys.argv[1:4]
    sys.exit(0 if (c1 if mode == 'c1' else c2)(new, ref) else 1)
