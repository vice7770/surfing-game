"""Puts the pictures of a moment beside each other: the game's own, the WebGL 2 replay, the WebGPU replay, and where the last lies apart from the first.
python3 pictures.py <capture folder> <folder of kept replays> <moment> <out.jpg> [--up] [--crop=x,y,w,h ...]   (needs numpy and Pillow; replay.html with &keep=1 keeps the replays)
Every row's picture is laid over the one before at the points the water changed; what the game drew between the rows (surfer, foam) comes from the game."""
import json
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

flags = [a for a in sys.argv[1:] if a.startswith("--")]
capture, kept, moment, target = [a for a in sys.argv[1:] if not a.startswith("--")]
about = json.load(open(f"{capture}/{moment}.json"))
W, H = about["size"]
STRONG = 60


def load(path):
    return np.fromfile(path, np.uint8).reshape(H, W, 4)[::-1, :, :3].astype(int)


def whole(way):
    """The last picture with every water point drawn `way`, and which points are water."""
    picture, water, last = None, np.zeros((H, W), bool), None
    for n, row in enumerate(about["rows"]):
        before, after = load(f"{capture}/{row['before']}.bin"), load(f"{capture}/{row['after']}.bin")
        ours = after if way is None else load(f"{kept}/{moment}-r{n}-{way}.rgba")
        changed = (before != after).any(2)
        if picture is None:
            picture = before.copy()
        else:
            between = (last != before).any(2)
            picture[between] = before[between]
            water[between] = False
        picture[changed] = ours[changed]
        water |= changed
        last = after
    return picture, water


game, water = whole(None)
webgl, _ = whole("webgl")
webgpu, _ = whole("webgpu-up" if "--up" in flags else "webgpu")
far = np.abs(webgpu - game).max(2)
shown = np.clip(far * STRONG, 0, 255)
apart = np.stack([shown, shown, shown], 2)
apart[~water] = [24, 28, 60]
font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 24)
names = ["The game today (WebGL 2)", "Replay in plain WebGL 2", "Replay in WebGPU, the text translated by the program", f"WebGPU against the game, STRENGTHENED {STRONG} times (one step of 255 shows as {STRONG}); dark blue: no water"]


def sheet(parts, wide):
    tiles = []
    for name, part in zip(names, parts):
        im = Image.fromarray(part.astype(np.uint8))
        im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS if im.width > wide else Image.NEAREST)
        tile = Image.new("RGB", (wide, im.height + 36), (250, 250, 250))
        tile.paste(im, (0, 36))
        ImageDraw.Draw(tile).text((6, 5), name, fill=(20, 20, 20), font=font)
        tiles.append(tile)
    out = Image.new("RGB", (wide * 2 + 8, tiles[0].height * 2 + 8), (250, 250, 250))
    for i, tile in enumerate(tiles):
        out.paste(tile, ((i % 2) * (wide + 8), (i // 2) * (tile.height + 8)))
    return out


sheet([game, webgl, webgpu, apart], 1323).save(target, quality=90)
for i, crop in enumerate(f[7:] for f in flags if f.startswith("--crop=")):
    x, y, w, h = map(int, crop.split(","))
    sheet([p[y:y + h, x:x + w] for p in (game, webgl, webgpu, apart)], 1000).save(target.replace(".jpg", f"-{i + 1}.jpg"), quality=92)
f = far[water]
print(moment, f"{water.sum()} points of water, the same {100 * (f == 0).mean():.2f} %, within 1 {100 * (f <= 1).mean():.3f} %, within 3 {100 * (f <= 3).mean():.4f} %, further {int((f > 3).sum())}, most {f.max()}")
