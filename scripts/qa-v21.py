"""Build 21 release walk: every child tile and game for every age band, free and Premium, plus Parents Space, at 390x844 and 375x667.
Web export served on http://127.0.0.1:8797 with SPA fallback."""
import asyncio, os, json, re, sys
PHASE=sys.argv[1] if len(sys.argv)>1 else 'all'
BSET=(sys.argv[2].split(',') if len(sys.argv)>2 else ['2-4','5-7','8-11','12-14','15-18'])
RUN=PHASE+'_'+'+'.join(BSET)
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(__file__),'..','qa-v21'); os.makedirs(OUT,exist_ok=True)
BASE='http://127.0.0.1:8797'
BANDS=['2-4','5-7','8-11','12-14','15-18']
DEAD=re.compile(r"(?i:Not enough|Unknown game|Unmatched Route|This screen doesn|not found|No saint for this round|No matching quizzes|No discussion for this age|No name to unscramble|Not this age’s game|color\b|favorite|center\b|artificial intelligence)|\bundefined\b|\bNaN\b|\bAI\b")
AUDIT_JS="""() => { const w = window.innerWidth; const sw = document.scrollingElement.scrollWidth;
 const back = !!document.querySelector('[aria-label="Go back"]');
 let small = 0, smallS = [];
 for (const el of document.querySelectorAll('[role=button],[role=link],[role=radio],a,button')) { const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && (r.height < 44 || r.width < 40)) { small++; smallS.push(((el.innerText||el.getAttribute('aria-label')||'')+'').slice(0,24)+' '+Math.round(r.width)+'x'+Math.round(r.height)); } }
 return { sw, w, back, small, smallS: smallS.slice(0,3), text: document.body.innerText }; }"""
issues=[]; rows=[]; log=[]
KIDS=[['Mia','2-4'],['Ava','5-7'],['Sofia','8-11'],['Tom','12-14'],['Grace','15-18']]
SET_JS="""([kids, premium]) => { let done = 0;
 for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const raw = localStorage.getItem(k);
  if (!raw || raw.indexOf('activeChildId') < 0) continue; let data; try { data = JSON.parse(raw); } catch (e) { continue; }
  const visit = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.children) && 'activeChildId' in o) {
     o.children = kids.map((c, j) => ({ id: 'qa_child_' + j, displayName: c[0], ageBand: c[1] })); o.activeChildId = 'qa_child_0'; o.viewBand = null;
     o.subscription = premium ? { plan: 'annual', status: 'active', renewsOrExpiresOn: '2027-12-31' } : { plan: null, status: 'free', renewsOrExpiresOn: null }; done++; }
     for (const v of Object.values(o)) visit(v); };
  visit(data); localStorage.setItem(k, JSON.stringify(data)); } return done; }"""
async def check(page, label, path, shot=None, full=False, expect_back=True):
    try:
        await page.goto(BASE+path, wait_until='networkidle'); await page.wait_for_timeout(1100)
    except Exception as e:
        issues.append({'where':label,'path':path,'issue':'load error '+str(e)[:60]}); return None
    o = await page.evaluate(AUDIT_JS)
    t = o['text']
    m = DEAD.findall(t)
    row={'where':label,'path':path,'w':o['w'],'scrollWidth':o['sw'],'back':o['back'],'small':o['small'],'dead':list(set(m))}
    rows.append(row)
    open(os.path.join(OUT,'release-walk-%s.jsonl' % RUN),'a').write(json.dumps(row,ensure_ascii=False)+'\n')
    if m: issues.append({'where':label,'path':path,'issue':'text: '+', '.join(sorted(set(m)))})
    if o['sw'] > o['w'] + 1: issues.append({'where':label,'path':path,'issue':'page overflow %s>%s' % (o['sw'],o['w'])})
    if expect_back and not o['back']: issues.append({'where':label,'path':path,'issue':'no back control'})
    if o['small']: issues.append({'where':label,'path':path,'issue':'small targets %s' % o['smallS']})
    if len(t.strip()) < 40: issues.append({'where':label,'path':path,'issue':'blank screen'})
    if shot: await page.screenshot(path=os.path.join(OUT, shot+'.png'), full_page=full)
    return t
async def tiles_on(page):
    return await page.evaluate("""() => [...document.querySelectorAll('[data-testid^="kids-"]')].map(e => e.getAttribute('data-testid'))""")
async def walk(page, tier, vw):
    for i, (name, band) in enumerate(KIDS):
        if band not in BSET: continue
        await page.goto(BASE+'/kids', wait_until='networkidle'); await page.wait_for_timeout(900)
        await page.get_by_test_id('kid-card-%d' % i).click(); await page.wait_for_timeout(1200)
        if tier == 'free' and i > 0:
            log.append('%s %s %s: locked child opens %s' % (tier, vw, band, page.url)); 
            if '/paywall' not in page.url: issues.append({'where':tier+' '+band,'path':'/kids','issue':'locked child did not open Premium page'})
            continue
        shotname = ('%s-kid-space-%s' % ('03' if tier=='premium' else '02', band)) if vw == 390 else None
        await check(page, '%s %d %s kid-space' % (tier, vw, band), '/kid-space', shotname, True)
        ids = await tiles_on(page)
        log.append('%s %d %s tiles: %s' % (tier, vw, band, ','.join(x[5:] for x in ids)))
        # open each tile by clicking, check the screen it lands on
        for tid in ids:
            await page.goto(BASE+'/kid-space', wait_until='networkidle'); await page.wait_for_timeout(700)
            try:
                await page.get_by_test_id(tid).click(); await page.wait_for_timeout(1300)
            except Exception as e:
                issues.append({'where':'%s %s'%(tier,band),'path':tid,'issue':'tile not clickable'}); continue
            url = page.url.replace(BASE,'')
            shot = None
            if vw == 390 and tier == 'premium' and tid in ('kids-colouring','kids-mass') and band in ('2-4','8-11','15-18'):
                shot = '04-%s-%s' % (tid[5:], band)
            await check(page, '%s %d %s %s' % (tier, vw, band, tid), url, shot, True)
        # every game in the lineup
        await page.goto(BASE+'/(tabs)/games', wait_until='networkidle'); await page.wait_for_timeout(900)
        kinds = await page.evaluate("""() => [...document.querySelectorAll('[role=button]')].map(e => e.getAttribute('aria-label')||'')""")
        for kind in ['match','bible','who-am-i','memory','puzzle','virtue','citation','mass-prep','reflection','journal']:
            await check(page, '%s %d %s game %s' % (tier, vw, band, kind), '/game/'+kind)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for tier, vw, vh in [x for x in [('free',390,844),('premium',390,844),('premium',375,667),('free',375,667)] if PHASE in ('all','%s-%d' % (x[0],x[1]))]:
            ctx = await b.new_context(viewport={'width':vw,'height':vh}, device_scale_factor=2)
            page = await ctx.new_page(); errs=[]
            page.on('pageerror', lambda e: errs.append(str(e)[:120]))
            await page.goto(BASE+'/', wait_until='networkidle'); await page.wait_for_timeout(3000)
            await page.get_by_test_id('welcome-start-now').click(); await page.wait_for_timeout(2200)
            if tier=='free' and vw==390: await page.screenshot(path=os.path.join(OUT,'01-first-open-trial.png'), full_page=True)
            await page.get_by_test_id('trial-free').click(); await page.wait_for_timeout(1500)
            await page.evaluate(SET_JS, [KIDS, tier=='premium'])
            await page.goto(BASE+'/', wait_until='networkidle'); await page.wait_for_timeout(1800)
            if vw==390: await check(page,'%s hub'%tier,'/', '00-entry-hub-%s'%tier, False, False)
            await check(page,'%s %d picker'%(tier,vw),'/kids','05-whos-playing-%s'%tier if vw==390 else None)
            await walk(page, tier, vw)
            if '2-4' not in BSET: await ctx.close(); continue
            # Parents Space and every card
            await check(page,'%s %d parents'%(tier,vw),'/parents','06-parents-space-%s'%tier if vw==390 else None, True)
            pids = await page.evaluate("""() => [...document.querySelectorAll('[data-testid^="parents-"]')].map(e => e.getAttribute('data-testid'))""")
            for pid in pids:
                await page.goto(BASE+'/parents', wait_until='networkidle'); await page.wait_for_timeout(700)
                await page.get_by_test_id(pid).click(); await page.wait_for_timeout(1300)
                url = page.url.replace(BASE,'')
                if '/parents' == url:  # parent gate dialog may appear
                    continue
                await check(page,'%s %d %s'%(tier,vw,pid), url, '07-paywall-%s'%tier if (pid=='parents-subscription' and vw==390) else None, True)
            for r in ['/(tabs)/more','/settings','/notifications','/plan','/calendar','/(tabs)/mass','/(tabs)/prayers','/faith-plan','/advent-lent','/resources','/discover','/customs','/routines','/sacrament-prep','/parent-coach','/novenas','/devotions','/season-printables','/acknowledgements','/privacy','/subscription','/favourites','/personal-dates','/capsule','/turn-taker','/invite-family']:
                await check(page,'%s %d parent-route'%(tier,vw), r)
            log.append('%s %d page errors: %d %s' % (tier, vw, len(errs), errs[:2]))
            await ctx.close()
        await b.close()
    json.dump({'rows':rows,'issues':issues},open(os.path.join(OUT,'release-walk-%s.json' % RUN),'w'),indent=1,ensure_ascii=False)
    print('\n'.join(log)); print('screens checked:', len(rows)); print('issues:', len(issues))
    from collections import Counter
    c = Counter((i['issue'][:70], i['path']) for i in issues)
    for k, v in c.most_common(60): print(v, k)
asyncio.run(main())
