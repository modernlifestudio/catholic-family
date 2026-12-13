"""Build 20 icon: full-bleed warm navy, a bold glowing gold home with a navy cross. Reads clearly at 60x60."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path(__file__).resolve().parents[1]
S = 4096  # supersample, then downsize to 1024

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def icon():
    top, bottom = (22, 38, 84), (12, 22, 52)
    img = Image.new('RGB', (S, S))
    px = ImageDraw.Draw(img)
    for y in range(S):
        px.line([(0, y), (S, y)], fill=lerp(top, bottom, y / S))
    # warm halo behind the house
    glow = Image.new('L', (S, S), 0)
    ImageDraw.Draw(glow).ellipse([S*0.14, S*0.12, S*0.86, S*0.84], fill=150)
    glow = glow.filter(ImageFilter.GaussianBlur(S*0.08))
    img = Image.composite(Image.new('RGB', (S, S), (255, 176, 64)), img, glow)
    # house: roof triangle + body, rounded feel via thick outline join
    cx = S // 2
    roof_top = S * 0.17
    eave_y = S * 0.45
    left, right = S * 0.17, S * 0.83
    body_l, body_r, base = S * 0.25, S * 0.75, S * 0.83
    house = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(house)
    d.polygon([(cx, roof_top), (right, eave_y), (left, eave_y)], fill=255)
    d.rounded_rectangle([body_l, eave_y - 10, body_r, base], radius=int(S*0.05), fill=255)
    # gold gradient fill
    gold = Image.new('RGB', (S, S))
    gd = ImageDraw.Draw(gold)
    for y in range(S):
        gd.line([(0, y), (S, y)], fill=lerp((255, 214, 102), (232, 150, 40), y / S))
    # soft shadow
    shadow = house.filter(ImageFilter.GaussianBlur(S*0.02))
    img = Image.composite(Image.new('RGB', (S, S), (6, 10, 28)), img, shadow.point(lambda v: int(v*0.55)))
    img = Image.composite(gold, img, house)
    # navy cross inside the house
    cd = ImageDraw.Draw(img)
    navy = (18, 32, 72)
    w = S * 0.085
    v_top, v_bot = S * 0.36, S * 0.76
    cd.rounded_rectangle([cx - w/2, v_top, cx + w/2, v_bot], radius=int(w*0.25), fill=navy)
    arm_y = S * 0.47
    cd.rounded_rectangle([cx - S*0.15, arm_y, cx + S*0.15, arm_y + w], radius=int(w*0.25), fill=navy)
    return img.resize((1024, 1024), Image.LANCZOS)

out = icon()
out.save(ROOT / 'assets' / 'icon.png')
out.resize((48, 48), Image.LANCZOS).save(ROOT / 'assets' / 'favicon.png')
qa = ROOT / 'qa-v20'
qa.mkdir(exist_ok=True)
out.resize((60, 60), Image.LANCZOS).save(qa / 'icon-60x60.png')
before = Image.open(ROOT / 'qa-v20' / 'icon-before-1024.png') if (qa / 'icon-before-1024.png').exists() else None
row = Image.new('RGB', (60*2 + 30, 60 + 20), (242, 242, 247))
if before: row.paste(before.convert('RGB').resize((60, 60), Image.LANCZOS), (10, 10))
row.paste(out.resize((60, 60), Image.LANCZOS), (80, 10))
row.save(qa / 'icon-60x60-before-after.png')
row.resize((row.width*4, row.height*4), Image.NEAREST).save(qa / 'icon-60x60-before-after-zoom4x.png')
print('ok')
