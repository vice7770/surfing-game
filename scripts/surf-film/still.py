# still.py <first.png> <out.avif> <most bytes>: one picture as AVIF, as good as the bytes allow. Needs Pillow 11.3 or newer.
import io
import sys

from PIL import Image

source, out, most = Image.open(sys.argv[1]).convert('RGB'), sys.argv[2], int(sys.argv[3])
low, high, best = 5, 95, None
while low <= high:
    quality, made = (low + high) // 2, io.BytesIO()
    source.save(made, 'AVIF', quality=quality, speed=6, max_threads=2, subsampling='4:2:0')
    if made.tell() <= most:
        best, low = (quality, made.getvalue()), quality + 1
    else:
        high = quality - 1
if best is None:
    sys.exit(f'{out}: not under {most} bytes')
with open(out, 'wb') as file:
    file.write(best[1])
print(f'{out.rsplit("/", 1)[-1]} {source.width}x{source.height} {len(best[1])} bytes, quality {best[0]}')
