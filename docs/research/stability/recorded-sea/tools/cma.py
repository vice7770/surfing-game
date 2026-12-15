"""CMA-ES (Hansen's (mu/mu_w, lambda) with the tutorial's constants), plain Python, higher score better.

    es = CMA(n, sigma, seed, lam)
    xs = es.ask()            lam points
    es.tell(xs, scores)
State goes to and from JSON (`state`, `CMA.of`), so a stopped search goes on where it was. Run the file for its self test.
"""
import json, math, random


def eigen(a):
    """Eigenvalues and vectors (columns) of a symmetric matrix, by Jacobi rotations."""
    n = len(a)
    a = [r[:] for r in a]
    v = [[float(i == j) for j in range(n)] for i in range(n)]
    for _ in range(60):
        off = sum(a[i][j] ** 2 for i in range(n) for j in range(i))
        if off < 1e-22 * max(1e-300, sum(a[i][i] ** 2 for i in range(n))):
            break
        for p in range(n - 1):
            for q in range(p + 1, n):
                if a[p][q] == 0:
                    continue
                t = (a[q][q] - a[p][p]) / (2 * a[p][q])
                t = (1 if t >= 0 else -1) / (abs(t) + math.sqrt(t * t + 1))
                c = 1 / math.sqrt(t * t + 1)
                s = t * c
                for k in range(n):
                    a[k][p], a[k][q] = c * a[k][p] - s * a[k][q], s * a[k][p] + c * a[k][q]
                for k in range(n):
                    a[p][k], a[q][k] = c * a[p][k] - s * a[q][k], s * a[p][k] + c * a[q][k]
                for k in range(n):
                    v[k][p], v[k][q] = c * v[k][p] - s * v[k][q], s * v[k][p] + c * v[k][q]
    return [a[i][i] for i in range(n)], v


class CMA:
    def __init__(self, n, sigma, seed, lam=None, mean=None):
        self.n, self.sigma, self.lam = n, sigma, lam or 4 + int(3 * math.log(n))
        self.mean = list(mean) if mean else [0.0] * n
        self.rng = random.Random(seed)
        self.C = [[float(i == j) for j in range(n)] for i in range(n)]
        self.pc, self.ps, self.gen = [0.0] * n, [0.0] * n, 0
        self._const()

    def _const(self):
        n, lam = self.n, self.lam
        self.mu = lam // 2
        w = [math.log((lam + 1) / 2) - math.log(i + 1) for i in range(self.mu)]
        t = sum(w)
        self.w = [x / t for x in w]
        me = 1 / sum(x * x for x in self.w)
        self.me = me
        self.cc = (4 + me / n) / (n + 4 + 2 * me / n)
        self.cs = (me + 2) / (n + me + 5)
        self.c1 = 2 / ((n + 1.3) ** 2 + me)
        self.cm = min(1 - self.c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me))
        self.ds = 1 + 2 * max(0.0, math.sqrt((me - 1) / (n + 1)) - 1) + self.cs
        self.chi = math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n))
        self._roots()

    def _roots(self):
        d, self.B = eigen(self.C)
        self.D = [math.sqrt(max(x, 1e-20)) for x in d]

    def ask(self):
        out = []
        for _ in range(self.lam):
            z = [self.rng.gauss(0, 1) for _ in range(self.n)]
            y = [sum(self.B[i][k] * self.D[k] * z[k] for k in range(self.n)) for i in range(self.n)]
            out.append([self.mean[i] + self.sigma * y[i] for i in range(self.n)])
        return out

    def tell(self, xs, scores):
        n = self.n
        order = sorted(range(len(xs)), key=lambda i: -scores[i])[:self.mu]
        old = self.mean
        self.mean = [sum(w * xs[k][i] for w, k in zip(self.w, order)) for i in range(n)]
        y = [(self.mean[i] - old[i]) / self.sigma for i in range(n)]
        z = [sum(self.B[i][k] * y[i] for i in range(n)) / self.D[k] for k in range(n)]
        ci = [sum(self.B[i][k] * z[k] for k in range(n)) for i in range(n)]
        a = math.sqrt(self.cs * (2 - self.cs) * self.me)
        self.ps = [(1 - self.cs) * self.ps[i] + a * ci[i] for i in range(n)]
        self.gen += 1
        norm = math.sqrt(sum(p * p for p in self.ps))
        h = 1.0 if norm / math.sqrt(1 - (1 - self.cs) ** (2 * self.gen)) < (1.4 + 2 / (n + 1)) * self.chi else 0.0
        b = math.sqrt(self.cc * (2 - self.cc) * self.me)
        self.pc = [(1 - self.cc) * self.pc[i] + h * b * y[i] for i in range(n)]
        ys = [[(xs[k][i] - old[i]) / self.sigma for i in range(n)] for k in order]
        keep = 1 - self.c1 - self.cm + self.c1 * (1 - h) * self.cc * (2 - self.cc)
        for i in range(n):
            for j in range(i + 1):
                v = keep * self.C[i][j] + self.c1 * self.pc[i] * self.pc[j] + self.cm * sum(w * q[i] * q[j] for w, q in zip(self.w, ys))
                self.C[i][j] = self.C[j][i] = v
        self.sigma *= math.exp((self.cs / self.ds) * (norm / self.chi - 1))
        self._roots()

    def state(self):
        s = self.rng.getstate()
        return dict(n=self.n, sigma=self.sigma, lam=self.lam, mean=self.mean, C=self.C, pc=self.pc, ps=self.ps, gen=self.gen, rng=[s[0], list(s[1]), s[2]])

    @classmethod
    def of(cls, d):
        es = cls(d['n'], d['sigma'], 0, d['lam'], d['mean'])
        es.C, es.pc, es.ps, es.gen = d['C'], d['pc'], d['ps'], d['gen']
        es.rng.setstate((d['rng'][0], tuple(d['rng'][1]), d['rng'][2]))
        es._roots()
        return es


if __name__ == '__main__':
    for n, f, name in ((8, lambda x: -sum((10 ** (3 * i / 7)) * (v - 1) ** 2 for i, v in enumerate(x)), 'ellipsoid'),
                       (6, lambda x: -sum(100 * (x[i + 1] - x[i] ** 2) ** 2 + (1 - x[i]) ** 2 for i in range(5)), 'rosenbrock')):
        es, best = CMA(n, 0.5, 3), -1e99
        for g in range(400):
            if g == 50:
                es = CMA.of(json.loads(json.dumps(es.state())))
            xs = es.ask()
            s = [f(x) for x in xs]
            es.tell(xs, s)
            best = max(best, max(s))
        print(name, 'best', best, 'PASS' if best > -1e-9 else 'FAIL')
