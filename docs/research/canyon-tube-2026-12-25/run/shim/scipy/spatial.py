import numpy as np
class cKDTree:
    """Nearest points by sorting along x; enough for the facet chains."""
    def __init__(s, P): s.P = np.asarray(P, float); s.o = np.argsort(s.P[:, 0], kind="stable"); s.S = s.P[s.o]
    def query(s, Q, k=1):
        Q = np.asarray(Q, float); n = len(s.P); kk = min(k, n); D = np.full((len(Q), k), np.inf); J = np.full((len(Q), k), n)
        at = np.searchsorted(s.S[:, 0], Q[:, 0])
        for q in range(len(Q)):
            w = 24
            while True:
                a, b = max(0, at[q] - w), min(n, at[q] + w); d = np.hypot(s.S[a:b, 0] - Q[q, 0], s.S[a:b, 1] - Q[q, 1])
                i = np.argsort(d, kind="stable")[:kk]; reach = min(Q[q, 0] - s.S[a, 0] if a > 0 else np.inf, s.S[b - 1, 0] - Q[q, 0] if b < n else np.inf)
                if (a == 0 and b == n) or (len(i) == kk and d[i[-1]] <= reach): break
                w *= 3
            D[q, :len(i)] = d[i]; J[q, :len(i)] = s.o[a + i]
        return (D[:, 0], J[:, 0]) if k == 1 else (D, J)
    def query_pairs(s, r, output_type="ndarray"):
        out = []
        for a in range(len(s.P)):
            d = np.hypot(*(s.P[a + 1:] - s.P[a]).T); out += [(a, a + 1 + int(b)) for b in np.where(d <= r)[0]]
        return np.array(out, int).reshape(-1, 2)
