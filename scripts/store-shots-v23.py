"""Build 23 App Store screenshots from the web export, with short captions. Usage: python3 scripts/store-shots-v23.py
Writes store/screenshots-v23/<set>/<n>.png for iPhone 6.7 (1290x2796), iPhone 6.5 (1242x2688) and iPad 12.9 (2048x2732)."""
import asyncio, os, sys, io
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/tmp')
import qa_lib as Q
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FONT = os.path.join(ROOT, 'node_modules/@expo-google-fonts/libre-baskerville/700Bold/LibreBaskerville_700Bold.ttf')
NAVY = (27, 42, 74); CREAM = (250, 246, 239); GOLD = (196, 160, 90)
SETS = {'iphone67': (1290, 2796, 390), 'iphone65': (1242, 2688, 390), 'ipad129': (2048, 2732, 820)}
SLOTS = [
    ('/', True, 'Faith for Every Age'),
    ('/kid-space', True, 'Each Child’s Own Space'),
    ('/library/stories', True, 'Bible Stories by Age'),
    ('/games', True, 'Games and Quizzes'),
    ('/kids-prayers', True, 'Pray Together'),
    ('/parents', True, 'Tailor for Every Age'),
    ('/mass', True, 'Ready for Sunday'),
    ('/paywall', False, 'Start Free Today'),
]
def compose(raw, W, H, caption):
    img = Image.new('RGB', (W, H), NAVY)
    d = ImageDraw.Draw(img)
    band = int(H * 0.16)
    size = int(W * (0.075 if W < 1500 else 0.06))
    f = ImageFont.truetype(FONT, size)
    while d.textlength(caption, font=f) > W * 0.88: size -= 4; f = ImageFont.truetype(FONT, size)
    tw = d.textlength(caption, font=f)
    d.text(((W - tw) / 2, band * 0.42), caption, font=f, fill=CREAM)
    aw = int(W * 0.86); ah = H - band - int(H * 0.035)
    shot = raw.resize((aw, int(raw.height * aw / raw.width)), Image.LANCZOS).crop((0, 0, aw, ah))
    mask = Image.new('L', shot.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, aw - 1, ah + 200), radius=int(W * 0.05), fill=255)
    x = (W - aw) // 2
    img.paste(shot, (x, band), mask)
    return img
async def main():
    async with Q.async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name, (W, H, vw) in SETS.items():
            out = os.path.join(ROOT, 'store/screenshots-v23', name); os.makedirs(out, exist_ok=True)
            aw = W * 0.86; ah = H - int(H * 0.16) - int(H * 0.035)
            vh = int(vw * ah / aw)
            ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=3)
            page = await ctx.new_page()
            await page.goto(Q.BASE + '/', wait_until='networkidle'); await page.wait_for_timeout(2500)
            await Q.click(page, 'welcome-start-now', 2000); await Q.click(page, 'trial-free', 1500)
            for i, (route, premium, cap) in enumerate(SLOTS, 1):
                await Q.fresh(page, [['Ava', '5-7'], ['Tom', '12-14']], premium, '2026-12-14')
                await page.goto(Q.BASE + route, wait_until='networkidle'); await page.wait_for_timeout(1800)
                raw = Image.open(io.BytesIO(await page.screenshot())).convert('RGB')
                compose(raw, W, H, cap).save(os.path.join(out, '%d.png' % i))
            await ctx.close()
            print(name, 'done')
        await b.close()
asyncio.run(main())
