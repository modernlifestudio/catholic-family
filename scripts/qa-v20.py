"""Build 20 visual QA at 390x844 (and 375x667 audit) on http://127.0.0.1:8792 (web export with SPA fallback)."""
import asyncio, os, json, sys
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(__file__),'..','qa-v20')
BASE='http://127.0.0.1:8792'
os.makedirs(OUT,exist_ok=True)
log=[]
AUDIT_JS="""() => { const w = window.innerWidth; const bad = []; const small = [];
 for (const el of document.querySelectorAll('div,span,a,button')) { const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && (r.right > w + 1 || r.left < -1)) { const s = getComputedStyle(el); if (s.position !== 'fixed' && !el.closest('[style*="overflow-x"]') && !el.closest('[class*="ScrollView"]')) bad.push((el.innerText||'').slice(0,30)); } }
 for (const el of document.querySelectorAll('[role=button],[role=radio],[role=switch],[role=link],button,a')) { const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && r.top < 5000 && (r.height < 47.5 || r.width < 40)) small.push(((el.innerText||el.getAttribute('aria-label')||'')+'').replace(/\\n/g,' ').slice(0,28)+' '+Math.round(r.width)+'x'+Math.round(r.height)); }
 const sw = document.scrollingElement.scrollWidth; return { sw, w, bad: bad.slice(0,4), n: bad.length, small: small.slice(0,6), ns: small.length }; }"""
audit_rows=[]
async def audit(page,name):
    o=await page.evaluate(AUDIT_JS)
    audit_rows.append({'screen':name,'w':o['w'],'scrollWidth':o['sw'],'overflow':o['n'],'overflowSample':o['bad'],'smallTargets':o['ns'],'smallSample':o['small']})
    return o
async def shot(page,name,full=False):
    await page.wait_for_timeout(900)
    await page.screenshot(path=os.path.join(OUT,name+'.png'),full_page=full)
    o=await audit(page,name)
    log.append('%s: scrollWidth=%s overflow=%s small=%s %s' % (name,o['sw'],o['n'],o['ns'],o['small'][:3]))
async def go(page,path,wait=1800):
    await page.goto(BASE+path,wait_until='networkidle'); await page.wait_for_timeout(wait)
ADD_KIDS_JS="""(kids) => { let done = 0;
 for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const raw = localStorage.getItem(k);
  if (!raw || raw.indexOf('activeChildId') < 0) continue;
  let data; try { data = JSON.parse(raw); } catch (e) { continue; }
  const visit = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.children) && 'activeChildId' in o) {
     o.children = kids.map((c, j) => ({ id: 'qa_child_' + j, displayName: c[0], ageBand: c[1] })); o.activeChildId = 'qa_child_0'; o.viewBand = null; if (o.subscription && kids.length > 1) { o.subscription = { plan: 'annual', status: 'active', renewsOrExpiresOn: '2027-12-31' }; } done++; }
     for (const v of Object.values(o)) visit(v); };
  visit(data); localStorage.setItem(k, JSON.stringify(data)); }
 return done; }"""
ROUTES=['/','/kids','/kid-space','/(tabs)/games','/library/stories','/kids-prayers','/saints','/game/match','/game/bible','/game/who-am-i','/game/memory','/game/virtue','/game/reflection','/game/citation','/game/mass-prep','/quiet-pages','/parents','/plan','/(tabs)/mass','/calendar','/parent','/(tabs)/prayers','/family','/notifications','/paywall','/(tabs)/more','/settings','/trial']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        page=await ctx.new_page()
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        await page.goto(BASE+'/',wait_until='networkidle'); await page.wait_for_timeout(3500)
        await page.get_by_test_id('welcome-start-now').click(); await page.wait_for_timeout(2500)
        await shot(page,'01-first-open-7-day-trial',full=True)
        body=await page.inner_text('body'); log.append('trial: url=%s cta=%s free=%s price-line=%s' % (page.url,'Start 7-Day Free Trial' in body,'Continue with Free' in body,'Free for 7 days, then' in body))
        await page.get_by_test_id('trial-free').click(); await page.wait_for_timeout(2000)
        await shot(page,'02-entry-hub-after-free')
        body=await page.inner_text('body'); log.append('hub after free: %s' % ('Kids Space' in body and 'Parents Space' in body))
        # single child: Kids Space goes straight in
        await page.get_by_test_id('hub-kids').click(); await page.wait_for_timeout(1800)
        log.append('single child kids -> %s' % page.url)
        await shot(page,'03-kid-space-single-child')
        await page.get_by_test_id('kid-change-age').click(); await page.wait_for_timeout(600)
        await shot(page,'04-kid-space-change-age')
        # multi-kid device
        n=await page.evaluate(ADD_KIDS_JS,[['Ava','5-7'],['Leo','2-4'],['Sofia','8-11']])
        log.append('qa children injected into %d store(s)' % n)
        await go(page,'/',3000)
        await page.get_by_test_id('hub-kids').click(); await page.wait_for_timeout(1800)
        await shot(page,'05-whos-playing-kid-picker')
        body=await page.inner_text('body'); log.append('picker: url=%s names=%s' % (page.url, all(x in body for x in ['Ava','Leo','Sofia'])))
        await page.get_by_test_id('kid-card-1').click(); await page.wait_for_timeout(1800)
        await shot(page,'06-leo-kid-space-2-4')
        body=await page.inner_text('body'); log.append('leo space: switch=%s chips-menu=%s' % ('Switch child' in body, 'Ages 15–18' in body))
        await page.get_by_test_id('kids-games').click(); await page.wait_for_timeout(1800)
        await shot(page,'07-leo-play-games-2-4')
        await go(page,'/game/who-am-i'); await shot(page,'08-who-is-this-2-4-two-choices')
        await page.get_by_test_id('who-choice-right').click(); await page.wait_for_timeout(500); await shot(page,'08b-who-is-this-2-4-correct')
        await go(page,'/game/bible'); await shot(page,'09-story-order-2-4-fresh')
        await go(page,'/game/match'); await shot(page,'10-saint-match-2-4-fresh')
        await go(page,'/kids'); await page.get_by_test_id('kid-card-0').click(); await page.wait_for_timeout(1500)
        await go(page,'/game/match'); await shot(page,'11-saint-match-5-7-symbols')
        await go(page,'/game/bible'); await shot(page,'12-story-order-5-7-four-steps')
        await go(page,'/kids'); await page.get_by_test_id('kid-card-2').click(); await page.wait_for_timeout(1500)
        await go(page,'/game/bible'); await shot(page,'13-story-order-8-11-five-steps',full=True)
        # rotation: replay 2-4 who-is-this five times, no consecutive repeat
        await go(page,'/kids'); await page.get_by_test_id('kid-card-1').click(); await page.wait_for_timeout(1200)
        await go(page,'/game/who-am-i'); seen=[]
        for i in range(6):
            q=await page.inner_text('body'); seen.append([l for l in q.split('\n') if l.endswith('?') and len(l)<60][-1:] )
            await page.get_by_test_id('who-choice-right').click(); await page.wait_for_timeout(300)
            await page.get_by_test_id('game-again').click(); await page.wait_for_timeout(700)
        flat=[s[0] for s in seen if s]
        log.append('who-is-this 6 plays: %d unique of %d: %s' % (len(set(flat)),len(flat),flat))
        await go(page,'/parents'); await shot(page,'14-parents-space')
        await go(page,'/'); await shot(page,'15-entry-hub')
        # route audit at both sizes
        for (w,h) in [(390,844),(375,667)]:
            await page.set_viewport_size({'width':w,'height':h})
            for r in ROUTES:
                try:
                    await go(page,r,1500); await audit(page,'%dx%d %s' % (w,h,r))
                except Exception as e:
                    audit_rows.append({'screen':'%dx%d %s' % (w,h,r),'error':str(e)[:80]})
        log.append('page errors: %d %s' % (len(errs), errs[:3]))
        await b.close()
    json.dump(audit_rows,open(os.path.join(OUT,'ux-audit.json'),'w'),indent=1,ensure_ascii=False)
    print('\n'.join(log))
    print('AUDIT overflow screens:', [a['screen'] for a in audit_rows if a.get('overflow')])
    print('AUDIT small-target screens:', len([a for a in audit_rows if a.get('smallTargets')]))
    from collections import Counter
    c=Counter()
    for a in audit_rows:
        for s in a.get('smallSample',[]): c[s.rsplit(' ',1)[0][:24]+' '+s.rsplit(' ',1)[1]]+=1
    print('top small targets:', c.most_common(15))
asyncio.run(main())
