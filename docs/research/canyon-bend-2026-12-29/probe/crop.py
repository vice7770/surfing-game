import sys; from PIL import Image, ImageDraw, ImageFont
# crop.py out cols x0,y0,x1,y1 scale file=label ...
out, cols, box, scale = sys.argv[1], int(sys.argv[2]), tuple(map(int, sys.argv[3].split(','))), float(sys.argv[4]); it = [a.rsplit('=', 1) for a in sys.argv[5:]]
w, h = int((box[2]-box[0])*scale), int((box[3]-box[1])*scale); S = Image.new('RGB', (cols*w+(cols-1)*6, -(-len(it)//cols)*(h+6)-6), 'white'); f = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 22)
for n, (p, l) in enumerate(it):
    q = Image.open(p).convert('RGB').crop(box).resize((w, h), Image.LANCZOS); d = ImageDraw.Draw(q); t = l.replace('_', ' '); d.rectangle((0, 0, d.textlength(t, f)+16, 32), fill='white'); d.text((8, 4), t, 'black', f); S.paste(q, (n%cols*(w+6), n//cols*(h+6)))
S.save(out, quality=90); print(out, S.size)
