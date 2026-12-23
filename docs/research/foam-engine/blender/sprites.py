"""The sheet of small pictures the particles are drawn with: 4 x 4 cells of 128 px, read from the upper left, row by row.

<Blender's own python> sprites.py <out.png> [seed]      (numpy only; seconds)

Cells 0 to 7 torn clumps, 8 and 9 round drops, 10 and 11 stretched ones (long across the cell), 12 to 15 mist. Red and green are
the normal to the right and up (128: none), blue how much light gets into the piece's own hollows, alpha its cover. Unlit.
Each solid piece is a field in a box of 224^3: a bent sheet of water, eaten into and holed, beads and threads at its edges and drops
torn off round it, read from the front; mist is a cloud of fine drops with nothing solid in it.
"""
import struct, sys, zlib
import numpy as np

N, SS, CELL = 224, 2, 128
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 12)
line = (np.arange(N) + 0.5) / N * 2 - 1


def soft(a, sigma):
    """Evened over `sigma` grid steps."""
    size = a.shape[0]
    f = np.exp(-2 * (np.pi * np.fft.fftfreq(size) * sigma) ** 2)
    return np.fft.ifft2(np.fft.fft2(a) * f[:, None] * f[None, :]).real


def ball(field, at, r, stretch=(1, 1, 1)):
    """Adds a ball that reaches 1 at its own surface, so close ones melt together (axes: up, across, toward the eye)."""
    lo = [max(0, int((c - 2.2 * r * s + 1) / 2 * N)) for c, s in zip(at, stretch)]
    hi = [min(N, int((c + 2.2 * r * s + 1) / 2 * N) + 1) for c, s in zip(at, stretch)]
    if any(h <= l for l, h in zip(lo, hi)):
        return
    y, x, z = [((line[l:h] - c) / (r * s)) ** 2 for l, h, c, s in zip(lo, hi, at, stretch)]
    d = y[:, None, None] + x[None, :, None] + z[None, None, :]
    field[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]] += np.exp(1.6 * (1 - d)) * (d < 4.8)


def thread(field, a, b, r):
    n = max(2, int(np.linalg.norm(b - a) / (0.7 * r)))
    for q in np.linspace(0, 1, n):
        ball(field, a + (b - a) * q, r * (1 - 0.45 * np.sin(np.pi * q)))


def rough(sigmas, steep=1.0):
    a = sum(w * (lambda b: b / b.std())(soft(rng.normal(size=(N, N)), q)) for q, w in sigmas)
    return a * steep


def clump():
    """A torn piece of a lip: a bent sheet, billowed, eaten into from its edges and holed, with drops coming off it."""
    field = np.zeros((N, N, N), np.float32)
    y, x = np.meshgrid(line, line, indexing='ij')
    turn, longer, bend = rng.uniform(0, 2 * np.pi), rng.uniform(1.05, 1.45), rng.uniform(-0.7, 0.7)
    u, v = x * np.cos(turn) + y * np.sin(turn), y * np.cos(turn) - x * np.sin(turn)
    r2 = (u / longer) ** 2 + (v * longer) ** 2
    ragged = rough(((22, 0.42), (10, 0.34), (5, 0.24), (2.5, 0.12)))
    solid = 0.62 - r2 / 0.26 + 0.75 * ragged  # over 0: there is water
    thick = 0.02 + 0.13 * np.sqrt(np.clip(solid, 0, 1.4)) * (1 + 0.3 * rough(((9, 0.7), (4, 0.5))))
    middle = bend * (u * u - 0.05) + 0.09 * rough(((26, 0.8), (11, 0.45))) + 0.035 * rough(((5, 0.7), (2.6, 0.45)))
    z = line[None, None, :]
    q = ((z - middle[..., None]) / np.maximum(thick, 0.012)[..., None]) ** 2
    field += np.where((solid > 0)[..., None], np.exp(1.6 * (1 - np.minimum(q, 6))), 0).astype(np.float32)
    # Round beads where the edge draws itself together, some of them hanging on by a thread; then what has come off.
    edge = np.argwhere(np.abs(solid) < 0.03)
    if len(edge):
        for i, j in edge[rng.permutation(len(edge))[:34]]:
            at = np.array([line[i], line[j], middle[i, j]])
            r = 0.012 + 0.03 * rng.random() ** 2
            ball(field, at, r)
            if rng.random() < 0.3:
                away = at[:2] / (np.linalg.norm(at[:2]) + 1e-6) * rng.uniform(0.06, 0.2) + rng.normal(0, 0.04, 2)
                to = np.clip(at + [*away, 0], -0.9, 0.9)
                thread(field, at, to, 0.013)
                ball(field, to, r * rng.uniform(0.7, 1.2))
    for _ in range(40):
        a, far = rng.uniform(0, 2 * np.pi), 0.35 + 0.55 * rng.random() ** 1.5
        ball(field, np.array([far * np.sin(a), far * np.cos(a), rng.normal(0, 0.1)]), 0.008 + 0.03 * rng.random() ** 3)
    field[[0, 1, -2, -1]] = 0
    field[:, [0, 1, -2, -1]] = 0
    return field


def drop(stretch, twin):
    field = np.zeros((N, N, N), np.float32)
    if stretch:
        for q in np.linspace(-1, 1, 26):  # a head and a tail that thins
            ball(field, np.array([0.03 * np.sin(2.5 * q + twin), 0.62 * q, 0]), 0.2 * (1 - 0.62 * (q + 1) / 2) * np.sqrt(max(0.12, 1 - q * q * 0.75)))
        if twin:
            ball(field, np.array([0.04, 0.86, 0]), 0.05)
    else:
        for _ in range(5):
            ball(field, rng.normal(0, 0.1, 3), 0.42, 1 + rng.normal(0, 0.12, 3))
        if twin:
            ball(field, np.array([0.55, 0.6, 0]), 0.12)
    return field


def seen(field):
    """Front of the piece, looked at along its depth: normal, own shade, cover."""
    level = 1.0
    inside = field > level
    cover = inside.any(axis=2)
    k = np.where(cover, N - 1 - np.argmax(inside[:, :, ::-1], axis=2), 0)
    y, x = np.nonzero(cover)
    z = k[y, x]
    up = np.minimum(z + 1, N - 1)
    f0, f1 = field[y, x, z], field[y, x, up]
    depth = np.zeros((N, N))
    depth[y, x] = (z + np.clip((f0 - level) / np.maximum(f0 - f1, 1e-6), 0, 1)) / N * 2 - 1
    normal = np.zeros((N, N, 3))
    clip = lambda i: np.clip(i, 0, N - 1)
    g = np.stack([field[y, clip(x + 1), z] - field[y, clip(x - 1), z], field[clip(y + 1), x, z] - field[clip(y - 1), x, z], field[y, x, clip(z + 1)] - field[y, x, clip(z - 1)]], -1)
    normal[y, x] = -g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    # What stands before a place round about it keeps the sky off it.
    lit = np.ones((N, N))
    whole = np.where(cover, depth, depth[cover].min() if len(y) else 0)
    for sigma, much in ((3, 2.6), (8, 1.8), (18, 1.0)):
        lit -= much * np.clip(soft(whole, sigma) - whole, 0, None)
    return normal, np.clip(lit, 0.25, 1), cover.astype(float)


def mist():
    a = rng.normal(size=(N, N))
    cloud = sum(w * (lambda b: b / b.std())(soft(a if i == 0 else rng.normal(size=(N, N)), s)) for i, (s, w) in enumerate(((22, 0.55), (10, 0.35), (5, 0.2))))
    y, x = np.meshgrid(line, line, indexing='ij')
    lean = rng.uniform(-0.35, 0.35)
    r2 = ((x + lean * y) / 0.62) ** 2 + (y / 0.5) ** 2
    thick = np.exp(-1.5 * r2) * np.clip(0.75 + 0.5 * cloud, 0, None)
    dots = np.zeros((N, N))
    for _ in range(900):
        u, v = rng.normal(0, 0.4), rng.normal(0, 0.33)
        i, j = int((v + 1) / 2 * N), int((u + 1) / 2 * N)
        if 1 < i < N - 2 and 1 < j < N - 2:
            dots[i, j] += rng.uniform(0.5, 3)
    grain = soft(dots, 1.5) * 4.0
    rim = np.clip((1 - np.maximum(abs(x), abs(y))) / 0.12, 0, 1)
    cover = (1 - np.exp(-0.95 * thick - grain * np.exp(-0.8 * r2) * 0.55)) * rim
    s = soft(thick, 6)
    gy, gx = np.gradient(s)
    n = np.stack([-gx * 26, -gy * 26, np.ones_like(gx)], -1)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n, np.clip(1 - 0.35 * np.clip(soft(thick, 10) - thick, 0, 1), 0.4, 1), cover


def cell(normal, lit, cover):
    """Down to 128 px, and the colours carried on past the edge, so that none bleeds in when it is drawn small."""
    n = np.concatenate([normal[..., :2], lit[..., None]], -1) * cover[..., None]
    want = CELL
    at = (np.arange(want * SS) + 0.5) / (want * SS) * N - 0.5
    i = np.clip(np.round(at).astype(int), 0, N - 1)
    pick = lambda a: a[i][:, i].reshape(want, SS, want, SS, -1).mean(axis=(1, 3))
    n, c = pick(n), pick(cover[..., None])[..., 0]
    top, under = n.copy(), c.copy()
    for sigma in (1.5, 4, 12, 40):
        w = soft(c, sigma)[..., None]
        fill = np.stack([soft(n[..., q], sigma) for q in range(3)], -1)
        thin = np.clip(1 - under / 0.02, 0, 1)[..., None]
        top = top + thin * np.where(w > 1e-4, fill, 0) * (under[..., None] < 0.02)
        under = np.where(under < 0.02, under + np.clip(w[..., 0], 0, None), under)
    colour = top / np.maximum(under, 1e-5)[..., None]
    colour[under < 1e-5] = (0, 0, 1)
    out = np.stack([colour[..., 0] * 0.5 + 0.5, colour[..., 1] * 0.5 + 0.5, colour[..., 2], c], -1)
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)[::-1]  # rows from the top


cells = [cell(*seen(clump())) for _ in range(8)]
cells += [cell(*seen(drop(long, twin))) for long in (0, 1) for twin in (0, 1)]
cells += [cell(*mist()) for _ in range(4)]
sheet = np.concatenate([np.concatenate(cells[r * 4:r * 4 + 4], axis=1) for r in range(4)], axis=0)
rows = b''.join(b'\0' + row.tobytes() for row in sheet)
part = lambda kind, data: struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
open(sys.argv[1], 'wb').write(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>2I5B', 4 * CELL, 4 * CELL, 8, 6, 0, 0, 0)) + part(b'IDAT', zlib.compress(rows, 9)) + part(b'IEND', b''))
print('cover, share of each cell:', [round(float(c[..., 3].mean() / 255), 2) for c in cells])
