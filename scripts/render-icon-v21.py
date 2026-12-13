"""Build 21: Android adaptive icon layers and splash artwork matching the Build 20 iOS icon (gold home, navy cross)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'assets'
S = 2048
NAVY_TOP, NAVY_BOTTOM, CROSS = (22, 38, 84), (12, 22, 52), (18, 32, 72)

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradient(top, bottom):
    img = Image.new('RGB', (S, S)); d = ImageDraw.Draw(img)
    for y in range(S): d.line([(0, y), (S, y)], fill=lerp(top, bottom, y / S))
    return img

def house_mask(scale):
    """House silhouette centred, scale = fraction of canvas used (1.0 matches the iOS icon layout)."""
    m = Image.new('L', (S, S), 0); d = ImageDraw.Draw(m)
    c = S / 2
    def p(v): return c + (v - 0.5) * S * scale
    d.polygon([(p(0.5), p(0.17)), (p(0.83), p(0.45)), (p(0.17), p(0.45))], fill=255)
    d.rounded_rectangle([p(0.25), p(0.45) - 5, p(0.75), p(0.83)], radius=int(S * 0.05 * scale), fill=255)
    return m

def cross_mask(scale):
    m = Image.new('L', (S, S), 0); d = ImageDraw.Draw(m)
    c = S / 2
    def p(v): return c + (v - 0.5) * S * scale
    w = 0.085 * S * scale
    d.rounded_rectangle([c - w / 2, p(0.36), c + w / 2, p(0.76)], radius=int(w * 0.25), fill=255)
    d.rounded_rectangle([p(0.35), p(0.47), p(0.65), p(0.47) + w], radius=int(w * 0.25), fill=255)
    return m

def mark(scale, glow=True):
    """Gold home with navy cross on transparent."""
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    if glow:
        g = Image.new('L', (S, S), 0)
        c = S / 2; r = 0.36 * S * scale
        ImageDraw.Draw(g).ellipse([c - r, c - r - 0.02 * S * scale, c + r, c + r], fill=130)
        g = g.filter(ImageFilter.GaussianBlur(S * 0.06 * scale))
        out = Image.composite(Image.new('RGBA', (S, S), (255, 176, 64, 255)), out, g)
        out.putalpha(g)
    gold = gradient((255, 214, 102), (232, 150, 40)).convert('RGBA')
    h = house_mask(scale)
    out = Image.composite(gold, out, h)
    out = Image.composite(Image.new('RGBA', (S, S), CROSS + (255,)), out, cross_mask(scale))
    return out

def save(img, name, size=1024):
    img.resize((size, size), Image.LANCZOS).save(A / name)

# Adaptive icon: foreground inside the 66% safe zone, navy gradient background, white monochrome.
save(mark(0.72), 'android-icon-foreground.png')
save(gradient(NAVY_TOP, NAVY_BOTTOM).convert('RGBA'), 'android-icon-background.png')
mono = Image.new('RGBA', (S, S), (0, 0, 0, 0))
hm = house_mask(0.72); cm = cross_mask(0.72)
alpha = Image.composite(Image.new('L', (S, S), 0), hm, cm)
mono = Image.composite(Image.new('RGBA', (S, S), (255, 255, 255, 255)), mono, alpha)
save(mono, 'android-icon-monochrome.png')
# Splash: the iOS icon as a rounded tile on transparent (splash background stays warm ivory).
icon = Image.open(A / 'icon.png').convert('RGBA').resize((S, S), Image.LANCZOS)
mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.2237), fill=255)
tile = Image.new('RGBA', (S, S), (0, 0, 0, 0)); tile.paste(icon, (0, 0), mask)
save(tile, 'splash-icon.png')
# QA preview
qa = ROOT / 'qa-v21'; qa.mkdir(exist_ok=True)
prev = Image.new('RGB', (4 * 220 + 50, 260), (244, 239, 228))
bg = Image.open(A / 'android-icon-background.png').convert('RGBA'); fg = Image.open(A / 'android-icon-foreground.png')
adaptive = Image.alpha_composite(bg, fg).resize((200, 200), Image.LANCZOS)
cm2 = Image.new('L', (200, 200), 0); ImageDraw.Draw(cm2).ellipse([0, 0, 199, 199], fill=255)
prev.paste(adaptive, (10, 30), cm2)
prev.paste(Image.open(A / 'icon.png').resize((200, 200), Image.LANCZOS), (240, 30))
m = Image.open(A / 'android-icon-monochrome.png').resize((200, 200), Image.LANCZOS)
dark = Image.new('RGBA', (200, 200), (40, 40, 40, 255)); dark.alpha_composite(m); prev.paste(dark, (470, 30))
prev.paste(Image.open(A / 'splash-icon.png').resize((200, 200), Image.LANCZOS), (700, 30), Image.open(A / 'splash-icon.png').resize((200, 200), Image.LANCZOS))
prev.save(qa / 'icons-android-adaptive-ios-mono-splash.png')
print('ok')
