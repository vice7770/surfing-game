"""R0: the rows of one script in an old file against those of another script in a new file, as text, in file order.
usage: python3 -I r0.py <old.jsonl> <new.jsonl> <old script> <new script> [kinds to leave out, comma-separated]"""
import sys

old, new, a, b = sys.argv[1:5]
skip = set(sys.argv[5].split(',')) if len(sys.argv) > 5 else set()


def lines(path, script):
    tag, out, kinds = f'"script":"{script}"', [], {}
    for line in open(path):
        if tag not in line:
            continue
        k = line[9:line.find('"', 9)]
        if k in skip:
            continue
        kinds[k] = kinds.get(k, 0) + 1
        out.append(line.replace(tag, '"script":"*"', 1))
    return out, kinds


x, kx = lines(old, a)
y, ky = lines(new, b)
diff = [i for i, (p, q) in enumerate(zip(x, y)) if p != q]
ok = not diff and len(x) == len(y) and len(x) > 0
print(f"{a} = {b}: old {len(x)} lines, new {len(y)}, {len(diff)} differ{f', first at {diff[0]}' if diff else ''}; kinds {'the same' if kx == ky else f'{kx} / {ky}'}; left out {sorted(skip) or 'none'} -> {'EQUAL' if ok else 'NOT EQUAL'}")
