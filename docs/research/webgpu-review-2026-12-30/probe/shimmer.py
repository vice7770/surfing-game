# shimmer.py <folder> m0,m1 : judges saved pictures <m>p<0|1|2>-<way>.png, three neighbouring ones (1/60 s apart) of each way, against <m>p<j>-ref.png (drawn at double width and halved).
# detail: how well the fine detail lies in place (1 = as in the reference). edges: the points where one sample a point differs from four by more than 16 of 255.
# off: how far a way is from the reference there. jump: how much that error changes from one picture to the next, which is what an eye takes for flicker.
import sys, numpy as np
from PIL import Image
folder, moments = sys.argv[1], sys.argv[2].split(',')
box = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else [0.535, 0.51, 0.645, 0.735] # the surfer and the board, shares of the width and height
rms = lambda v: float(np.sqrt((v ** 2).mean()))
def high(a): g = a.mean(axis=2); return 4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]
for m in moments:
    size = Image.open(f'{folder}/{m}p0-ref.png').size
    def get(j, way):
        i = Image.open(f'{folder}/{m}p{j}-{way}.png').convert('RGB')
        return np.asarray(i if i.size == size else i.resize(size, Image.BILINEAR), dtype=np.float32)
    ref = [get(j, 'ref') for j in range(3)]; edge = np.zeros(ref[0].shape[:2], bool)
    for j in range(3): edge |= np.abs(get(j, '100s4') - get(j, '100s1')).max(axis=2) > 16
    near = np.zeros_like(edge); near[int(box[1] * size[1]):int(box[3] * size[1]), int(box[0] * size[0]):int(box[2] * size[0])] = True
    print(m, size, f'edges are {edge.mean() * 100:.2f} % of the points, {(edge & near).sum()} of them on surfer and board'); h = high(ref[1])
    for way in ('100s4', '100s2', '100s1', '92s4', '80s4'):
        e = [get(j, way) - ref[j] for j in range(3)]; off = np.abs(e[1]).max(axis=2); jump = np.abs(e[1] - (e[0] + e[2]) / 2).max(axis=2); g = high(get(1, way))
        print(f'  {way:6} detail {(g * h).sum() / np.sqrt((g ** 2).sum() * (h ** 2).sum()):.3f} | off: edges {rms(off[edge]):.1f}, surfer and board {rms(off[edge & near]):.1f} | jump: edges {rms(jump[edge]):.1f}, surfer and board {rms(jump[edge & near]):.1f}, whole picture {rms(jump):.1f}')
