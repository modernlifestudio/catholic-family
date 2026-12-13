
"""Build 18 visual QA at 390x844 on http://127.0.0.1:8782 (web export served with SPA fallback)."""
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(__file__),'..','qa-v18')
BASE='http://127.0.0.1:8782'
os.makedirs(OUT,exist_ok=True)
log=[]
async def shot(page,name):
    await page.wait_for_timeout(900)
    await page.screenshot(path=os.path.join(OUT,name+'.png'))
    log.append(name)
async def tap_text(page,text,exact=True):
    await page.get_by_text(text,exact=exact).first.click()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        page=await ctx.new_page()
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        await page.goto(BASE+'/',wait_until='networkidle')
        await page.wait_for_timeout(3500)
        await page.get_by_test_id('welcome-start-now').click()
        await page.wait_for_timeout(2500)
        await shot(page,'01-home-default')
        await page.get_by_test_id('age-bar-2-4').click()
        await page.wait_for_timeout(800)
        await shot(page,'02-home-age-bar-2-4')
        body=await page.inner_text('body')
        log.append('home has age bar: '+str('Showing for' in body))
        await page.goto(BASE+'/library/stories',wait_until='networkidle'); await page.wait_for_timeout(2500)
        await shot(page,'03-bible-stories-2-4')
        body=await page.inner_text('body')
        log.append('stories 2-4 label count: %d, 15-18 label count: %d' % (body.count('Ages 2–4'), body.count('Ages 15–18')))
        await page.goto(BASE+'/game/match',wait_until='networkidle'); await page.wait_for_timeout(2500)
        await shot(page,'04-saint-match-2-4')
        cards=page.locator('[data-testid^="toddler-card-"]')
        log.append('toddler cards: %d' % await cards.count())
        # play: tap a saint then its picture
        ids=[await cards.nth(i).get_attribute('data-testid') for i in range(await cards.count())]
        saint=[i for i in ids if i.endswith(':saint')][0]
        await page.get_by_test_id(saint).click(); await page.get_by_test_id(saint.replace(':saint',':picture')).click()
        await shot(page,'05-saint-match-2-4-matched')
        await page.goto(BASE+'/game/bible',wait_until='networkidle'); await page.wait_for_timeout(2500)
        await shot(page,'06-story-order-2-4')
        await page.get_by_test_id('toddler-step-0').click()
        await shot(page,'07-story-order-2-4-first-placed')
        await page.goto(BASE+'/paywall',wait_until='networkidle'); await page.wait_for_timeout(2500)
        await shot(page,'08-subscription')
        await page.goto(BASE+'/(tabs)/games',wait_until='networkidle'); await page.wait_for_timeout(2500)
        await shot(page,'09-stories-and-play-2-4')
        await page.goto(BASE+'/',wait_until='networkidle'); await page.wait_for_timeout(3000)
        await page.get_by_test_id('age-bar-15-18').click(); await page.wait_for_timeout(800)
        await shot(page,'10-home-age-bar-15-18')
        log.append('page errors: %d %s' % (len(errs), errs[:3]))
        await b.close()
    print('\n'.join(log))
asyncio.run(main())
