"""Cuts the Midjourney source sheets in a.i./mid-journey into the game's art.

Run from the project root:  python3 scripts/art.py   (needs Pillow)
"""
import glob, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SRC, OUT = 'a.i./mid-journey/', 'src/art/'

# Boxes on the 1024px icon sheets: x0, y0, x1, y1
ICONS = {
    1: dict(anchor=(96,80,308,332), gull=(368,100,636,300), net=(700,88,940,328), shell=(396,408,628,616),
            rope=(700,408,940,616), boat=(76,740,332,904), compass=(380,688,644,956), key=(712,708,928,936)),
    2: dict(wheat=(152,68,356,304), reeds=(416,76,612,296), yoke=(640,108,928,268), amphora=(712,304,888,508),
            leaf=(156,516,340,728), wheel=(690,530,870,710), ingot=(360,752,600,956), basket=(680,752,896,928)),
    3: dict(cairn=(100,120,276,344), goat=(320,112,520,352), pick=(552,120,720,344), storm=(736,124,956,336),
            pine=(328,400,500,652), ladder=(556,400,700,656), fire=(748,404,936,644), waystone=(112,405,262,645)),
    4: dict(axe=(96,112,280,356), ash=(308,124,532,340), thread=(564,124,728,372), horn=(756,132,952,340),
            obsidian=(350,412,492,644), column=(550,440,748,668), volcano=(755,400,950,644), plaster=(100,410,275,660)),
    5: dict(amber=(100,80,340,350), bolt=(396,70,632,350), trident=(716,64,916,350), wave=(85,376,350,640),
            eye=(676,410,950,600), pelt=(70,672,334,960), torque=(364,704,668,936), star=(680,680,945,940)),
    6: dict(tent=(36,172,296,412), prow=(308,152,520,418), laurel=(540,160,756,428), knot=(780,160,970,428),
            horn=(40,620,292,804), oar=(280,576,524,844), shield=(528,592,760,844), signal=(772,568,1010,868)),
}

def ink(im):
    """Alpha of the gold line art: how far each pixel sits below the parchment around it."""
    b = im.convert('RGB').getchannel('B')
    ground = b.filter(ImageFilter.MaxFilter(9)).resize((256, 256)).filter(ImageFilter.GaussianBlur(10)).resize(b.size)
    return ImageChops.subtract(ground, b).point(lambda v: 0 if v < 52 else min(255, int((v - 52) * 3.8)))

def disc(name, cx, cy, r, size):
    im = Image.open(SRC + name).convert('RGB').crop((cx - r, cy - r, cx + r, cy + r))
    mask = Image.new('L', (r * 4, r * 4), 0)
    ImageDraw.Draw(mask).ellipse((6, 6, r * 4 - 6, r * 4 - 6), fill=255)
    im.putalpha(mask.resize(im.size, Image.LANCZOS))
    return im.resize((size, size), Image.LANCZOS)

def main():
    for d in ('icons', 'scenes', 'coins', 'faces'):
        os.makedirs(OUT + d, exist_ok=True)
    for n, boxes in ICONS.items():
        a = ink(Image.open(f'{SRC}Map {n} icon sheet.jpeg'))
        for name, box in boxes.items():
            c = a.crop(box)
            side = int(max(c.size) * 1.08)
            sq = Image.new('L', (side, side), 0)
            sq.paste(c, ((side - c.width) // 2, (side - c.height) // 2))
            out = Image.new('RGBA', (192, 192), (0, 0, 0, 0))
            out.putalpha(sq.resize((192, 192), Image.LANCZOS))
            out.save(f'{OUT}icons/{n}-{name}.webp', quality=80, method=6)
    scenes = {'title': 'Title scene', 'hub': 'Hub scene', 'epilogue': 'Epilogue scene'}
    for n in range(1, 7):
        scenes[f'map{n}'] = os.path.basename(glob.glob(f'{SRC}Map {n} atmosphere*')[0])[:-5]
    for out, name in scenes.items():
        im = Image.open(f'{SRC}{name}.jpeg').convert('RGB')
        dx, dy = int(im.width * .035), int(im.height * .055)     # lose the torn paper border
        im.crop((dx, dy, im.width - dx, im.height - dy)).save(f'{OUT}scenes/{out}.webp', quality=84, method=6)
    centres = {1: (512, 512, 365), 2: (512, 512, 370), 3: (512, 512, 372), 4: (512, 512, 372), 5: (512, 512, 405), 6: (512, 512, 370)}
    for n, (x, y, r) in centres.items():
        disc(f'Map {n} coin face.jpeg', x, y, r, 256).save(f'{OUT}coins/{n}.webp', quality=86, method=6)
    disc('Loading emblem.jpeg', 512, 512, 455, 320).save(f'{OUT}emblem.webp', quality=86, method=6)
    disc('Key Memory seal.jpeg', 512, 512, 345, 256).save(f'{OUT}seal.webp', quality=86, method=6)
    Image.open(f'{SRC}Parchment texture.jpeg').convert('RGB').crop((40, 40, 984, 984)).save(f'{OUT}parchment.webp', quality=80, method=6)
    sheet = Image.open(f'{SRC}Character sketch sheet.jpeg').convert('RGB')
    for name, x, y in (('thaddeus', 223, 124), ('aristandros', 544, 130), ('nikandra', 852, 146), ('podarkes', 1176, 116)):
        sheet.crop((x - 82, y - 72, x + 82, y + 92)).resize((328, 328), Image.LANCZOS).save(f'{OUT}faces/{name}.webp', quality=86, method=6)

if __name__ == '__main__':
    main()
