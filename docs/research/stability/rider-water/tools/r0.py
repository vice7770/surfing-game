"""3.9z R0 (REGISTRATION.md §8): the bench's rows of one script against the old file's, byte for byte, in file order.
Usage: python3 -I r0.py <old.jsonl> <new.jsonl> <script> [skip kinds, comma-separated]
Compares every line whose "script" is <script> (and whose kind is not skipped)."""
import json, sys
old, new, script = sys.argv[1], sys.argv[2], sys.argv[3]
skip = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else set()
def lines(p):
    out = []
    for line in open(p):
        if f'"script":"{script}"' not in line:
            continue
        k = line[9:line.find('"', 9)]
        if k in skip:
            continue
        out.append(line)
    return out
a, b = lines(old), lines(new)
diff = sum(1 for x, y in zip(a, b) if x != y)
first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
print(f'R0 {script} skip={sorted(skip)}: old {len(a)} lines, new {len(b)} lines, {diff} differ' + (f', first at line {first}' if first is not None else '') + (' -> EQUAL' if diff == 0 and len(a) == len(b) else ' -> NOT EQUAL'))
