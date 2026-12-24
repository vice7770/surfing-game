"""The power rules held against the work the solver's own eddies do (README, "The power rule").

python3 rules.py <trace.bin> [<trace.bin> ...]   (written by trace.ts; needs numpy)
One row a jump: breaking cells down one column, joined over gaps up to 2 m, solver time 29 to 43.2 s, x within 190 m,
z -140 to 0. `r` and the ratios are over bins of 1 s x 10 m x 10 m, the ratios over the strongest 40 % of them.
"""
import json
import sys
import numpy as np

G = 9.81


def load(path):
    meta = json.load(open(path + ".json"))
    rows = np.fromfile(path, np.float32)
    rows = rows[: len(rows) // meta["width"] * meta["width"]].reshape(-1, meta["width"])
    frames, i = [], 0
    while i < len(rows) and i + 1 + int(rows[i, 2]) <= len(rows):
        n = int(rows[i, 2])
        frames.append((float(rows[i, 1]), rows[i + 1 : i + 1 + n]))
        i += 1 + n
    return meta, frames


def bore(still, depth):
    """`boreDissipation`, m4/s3."""
    ok = (still > 0.05) & (depth > still)
    h1, h2 = np.where(ok, still, 1), np.where(ok, depth, 2)
    return np.where(ok, G * np.sqrt(G * h2 * (h1 + h2) / (2 * h1)) * h1 * (h2 - h1) ** 3 / (4 * h1 * h2), 0)


def table(path, start=29, end=43.2, gap=2):
    meta, frames = load(path)
    x, z, dz = (np.array(meta[k]) for k in ("x", "z", "dz"))
    out, at = [], []
    for t, a in frames:
        if not start <= t <= end:
            continue
        ix, iz = a[:, 0].astype(int), a[:, 1].astype(int)
        keep = (a[:, 4] > 0) & (np.abs(x[ix]) < 190) & (z[iz] > -140) & (z[iz] < 0)
        a, ix, iz = a[keep], ix[keep], iz[keep]
        order = np.lexsort((iz, ix))
        a, ix, iz = a[order], ix[order], iz[order]
        first = np.flatnonzero(np.r_[True, (np.diff(ix) != 0) | (np.diff(z[iz]) > gap + 1e-6)])
        cell = a[:, 4] * bore(a[:, 6], a[:, 5])
        work = a[:, 7] * dz[iz]
        for i, j in zip(first, np.r_[first[1:], len(a)]):
            q = a[i:j]
            top = int(np.argmax(q[:, 5] - q[:, 6]))
            strength, still = q[:, 4].max(), q[top, 6]
            out.append((cell[i:j].sum(), cell[i:j].max(), strength * bore(still, q[top, 5]), strength * bore(still, still + q[top, 11]), work[i:j].sum()))
            at.append((t, x[ix[i]], z[iz[i + top]]))
    out, at = np.array(out), np.array(at)
    key = np.floor(at[:, 0]) * 1e6 + np.floor((at[:, 1] + 400) / 10) * 1e3 + np.floor((at[:, 2] + 400) / 10)
    _, bins = np.unique(key, return_inverse=True)
    eddies = np.bincount(bins, out[:, 4])
    strong = eddies > np.percentile(eddies, 60)
    kilowatts = 1025 * meta["dx"] / len(np.unique(at[:, 0])) / 1000
    print(path)
    for k, name in enumerate(("sum of the cells", "largest single cell", "largest strength x the step", "the same up to the crest", "eddy work")):
        binned = np.bincount(bins, out[:, k])
        ratio = np.percentile(binned[strong] / eddies[strong], [10, 50, 90]).round(2)
        print(f"  {name:28s} {out[:, k].sum() * kilowatts:6.0f} kW   ratio {ratio}   r {np.corrcoef(binned, eddies)[0, 1]:.2f}")


for trace in sys.argv[1:]:
    table(trace)
