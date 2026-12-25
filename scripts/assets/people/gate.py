"""Gate 1: today's man, the new man, today's woman, the new woman, in the same pose, light and camera.
PEOPLE=<folder> python3 gate.py test|final [name ...]   names: trim-front trim-back low-front low-back close"""
import json
import math
import os
import subprocess
import sys

P = os.environ["PEOPLE"].rstrip("/") + "/"  # the folder with share/ (bodies, clothes, hair, poses-back) and work/
S = P + "share/"
O = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../public/assets/surfers")) + "/"
FILES = [("surfer5", O + "surfer5.glb"), ("surfer5", f"{S}bodies/surfer5.glb,{S}clothes/surfer5-shorts.glb,{S}hair/surfer5.glb"),
         ("surfer2", O + "surfer2.glb"), ("surfer2", f"{S}bodies/surfer2.glb,{S}clothes/surfer2-shorts.glb,{S}clothes/surfer2-shirt.glb,{S}hair/surfer2.glb")]
# How far the riders are turned before the camera, and how far apart they stand.
SET = {"trim-front": ("trim", 38, 0.98), "trim-back": ("trim", 218, 0.98), "low-front": ("compress-frontside", 22, 1.0), "low-back": ("compress-frontside", 212, 1.02)}


def nose(path):
    """Where the board's nose points in a pose, degrees round the upright: 0 to the camera."""
    with open(path) as handle:
        w, x, y, z = json.load(handle)["board"]["turn"]
    return math.degrees(math.atan2(-2 * (x * y - w * z), 1 - 2 * (x * x + z * z)))



mode, names = sys.argv[1], sys.argv[2:] or [*SET, "close"]
if "close" in names:  # faces and hands, for the sheet (gate_sheet.py)
    for part, look, size in (("face", "Head:20:0.95", "480x480"), ("hand", "LeftHandMiddle1:20:0.55", "480x340")):
        for k, (surfer, files) in enumerate(FILES):
            cmd = ["zsh", S + "compose.sh", "--person", f"{S}poses-back/{surfer}-trim-regular.json@0:{files}", "--today", "--noboard", "--look", "0:" + look, "--size", size, "--out", f"{P}work/j/cl-{part}-{k}.png"]
            subprocess.run(cmd + (["--final", "--samples", "64"] if mode == "final" else ["--samples", "16"]), check=True, stdout=subprocess.DEVNULL)
for name in [n for n in names if n != "close"]:
    pose, turn, gap = SET[name]
    base = ["zsh", S + "compose.sh"]
    for surfer, files in FILES:
        path = f"{S}poses-back/{surfer}-{pose}-regular.json"
        base += ["--person", f"{path}@{turn - nose(path):.1f}:{files}"]
    base += ["--today", "--square", "--gap", str(gap), "--view", "front"]
    if mode == "test":
        subprocess.run(base + ["--size", "960x540", "--out", f"{P}work/g1-{name}.png"], check=True, stdout=subprocess.DEVNULL)
    else:
        for wire in (False, True):
            out = f"{S}pictures/gate1-{name}{'-wire' if wire else ''}.png"
            subprocess.run(base + ["--size", "1920x1080", "--final", "--samples", "64", "--out", out] + (["--wire"] if wire else []), check=True, stdout=subprocess.DEVNULL)
            print(out, flush=True)
