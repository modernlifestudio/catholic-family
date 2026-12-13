"""Build 19 visual QA at 390x844 on http://127.0.0.1:8787 (web export served with SPA fallback)."""
import asyncio, os, json
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(__file__),'..','qa-v19')
BASE='http://127.0.0.1:8787'
os.makedirs(OUT,exist_ok=True)
log=[]
OVERFLOW_JS="""() => { const w = window.innerWidth; const bad = [];
 for (const el of document.querySelectorAll('div,span,a,button')) { const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && (r.right > w + 1 || r.left < -1)) { const s = getComputedStyle(el); if (s.position !== 'fixed' && !el.closest('[style*="overflow-x"]') ) bad.push((el.innerText||'').slice(0,40)); } }
 const sw = document.scrollingElement.scrollWidth; return { sw, w, bad: bad.slice(0,5), n: bad.length }; }"""
async def shot(page,name,full=False):
    await page.wait_for_timeout(1000)
    await page.screenshot(path=os.path.join(OUT,name+'.png'),full_page=full)
    o=await page.evaluate(OVERFLOW_JS)
    log.append('%s overflow: scrollWidth=%s n=%s %s' % (name,o['sw'],o['n'],o['bad']))
async def go(page,path):
    await page.goto(BASE+path,wait_until='networkidle'); await page.wait_for_timeout(2200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        page=await ctx.new_page()
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        await page.goto(BASE+'/',wait_until='networkidle'); await page.wait_for_timeout(3500)
        await page.get_by_test_id('welcome-start-now').click(); await page.wait_for_timeout(2500)
        await shot(page,'01-entry-hub')
        body=await page.inner_text('body'); log.append('hub has doors: %s %s, tab bar gone: %s' % ('Kids Space' in body,'Parents Space' in body,'Stories & Play' not in body))
        await page.get_by_test_id('hub-kids').click(); await page.wait_for_timeout(1500)
        await page.get_by_test_id('age-bar-2-4').click(); await page.wait_for_timeout(900)
        await shot(page,'02-kids-space-2-4')
        await page.get_by_test_id('kids-stories').click(); await page.wait_for_timeout(2000)
        await shot(page,'03-kids-bible-stories-2-4')
        body=await page.inner_text('body')
        log.append('stories 2-4: label 2-4=%d, 15-18=%d, Premium pills=%d' % (body.count('Ages 2–4'),body.count('Ages 15–18'),body.count('Premium')))
        # open a locked story
        cards=page.get_by_text('Premium',exact=True)
        await cards.nth(0).click(); await page.wait_for_timeout(1800)
        await shot(page,'04-locked-story-premium-preview')
        body=await page.inner_text('body'); log.append('locked story shows panel: %s' % ('opens with Premium' in body))
        await page.get_by_test_id('premium-panel-open').click(); await page.wait_for_timeout(1800)
        await shot(page,'05-premium-subscription',full=True)
        body=await page.inner_text('body'); log.append('paywall matrix: %s, packs mentioned: %s' % ('Every child in your family' in body, 'pack' in body.lower()))
        await go(page,'/kids')
        await page.get_by_test_id('kids-games').click(); await page.wait_for_timeout(2000)
        await shot(page,'06-kids-play-games-2-4')
        body=await page.inner_text('body'); log.append('games 2-4 free-to-play=%d premium=%d' % (body.count('Free to play'),body.count('Premium')))
        await go(page,'/game/match'); await shot(page,'07-saint-match-2-4-free')
        log.append('toddler cards: %d' % await page.locator('[data-testid^="toddler-card-"]').count())
        await go(page,'/game/bible'); await shot(page,'08-story-order-2-4-premium')
        await go(page,'/kids-prayers'); await shot(page,'09-kids-prayers-2-4')
        await go(page,'/')
        await page.get_by_test_id('hub-parents').click(); await page.wait_for_timeout(1800)
        await shot(page,'10-parents-space')
        await shot(page,'10b-parents-space-full',full=True)
        await page.get_by_test_id('parents-notifications').click(); await page.wait_for_timeout(1800)
        await shot(page,'11-reminders-off')
        await page.get_by_test_id('reminder-morning').click(); await page.wait_for_timeout(700)
        await page.get_by_test_id('reminder-sundayPrep').click(); await page.wait_for_timeout(900)
        await shot(page,'12-reminders-on-with-time')
        await go(page,'/novenas'); await shot(page,'13-premium-route-preview')
        await go(page,'/'); await shot(page,'14-entry-hub-return')
        log.append('page errors: %d %s' % (len(errs), errs[:3]))
        await b.close()
    print('\n'.join(log))
asyncio.run(main())
