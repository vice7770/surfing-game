"""The force the sum lacks while the steep wall is at the board (share over 0.5), as a share of the weight: its size, and its part square to the water and along the surfer's way. python missing.py TOOLS FILE..."""
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, budget as B
for r in B.load(sys.argv[2:])[0]:
    on = np.flatnonzero(r['wall'][r.k0:r.end - 1] > .5) + r.k0
    if '@' in r.name or len(on) < 10: continue
    R = r.residual(r.k0, r.end - 1) / (r.M * B.G); i = on - r.k0 - 1; i = i[(i >= 0) & (i < len(R))]; off = np.setdiff1d(np.arange(len(R)), np.concatenate([i, i + 1, i - 1])); k = i + r.k0 + 1
    n = np.stack([r['nx'], r['ny'], r['nz']], 1)[k]; u = np.stack([r['ux'], r['uy'], r['uz']], 1)[k]; q = R[i]
    print(f"{r.sea} w{r.wave} {r.name}: {len(i) / 60:.1f} s at the wall; missing {np.linalg.norm(q, axis=1).mean():.2f} of the weight (most {np.linalg.norm(q, axis=1).max():.2f}), elsewhere {np.linalg.norm(R[off], axis=1).mean():.4f}; square to the water {(q * n).sum(1).mean():+.2f}, along their way {((q * u).sum(1) / np.linalg.norm(u, axis=1)).mean():+.2f}")
