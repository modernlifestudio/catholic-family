"""Build 22 free vs Premium walk (single-child households first), at 375x667 (iPhone SE), 390x844 and 430x932 (Pro Max).
Web export served on http://127.0.0.1:8823 with SPA fallback. Usage: python3 scripts/qa-v22.py
Checks: page overflow, any text box running past the screen edge, clipped text, dead text, "AI"; gating on free and
Premium; one free try of an extra then "Ask a grown-up" with no buy button; first-open copy; Entry Hub moments."""
import asyncio, os, json, re
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(__file__),'..','qa-v22'); os.makedirs(OUT,exist_ok=True)
BASE='http://127.0.0.1:8823'
DEAD=re.compile(r"(?i:Not enough|Unknown game|Unmatched Route|This screen doesn|not found|undefined|artificial intelligence|Unlimited children)|\bNaN\b|\bAI\b")
AUDIT_JS="""() => { const w = window.innerWidth; const sw = document.scrollingElement.scrollWidth; const off = []; const clip = [];
 const leaves = [...document.querySelectorAll('div,span')].filter(e => e.childElementCount === 0 && (e.innerText||'').trim().length > 0);
 for (const el of leaves) { const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
   const t = (el.innerText||'').trim().slice(0,40);
   let a = el.parentElement, inScroller = false; while (a) { const ox = getComputedStyle(a).overflowX; if (ox === 'auto' || ox === 'scroll') { inScroller = true; break; } a = a.parentElement; }
   if (!inScroller && (r.right > w + 1 || r.left < -1)) off.push(t + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
   const cs = getComputedStyle(el);
   if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible' && cs.whiteSpace === 'nowrap') clip.push(t + ' (nowrap clipped)');
   if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none' && el.scrollHeight > el.clientHeight + 2) clip.push(t + ' (line clamp)'); }
 return { sw, w, off: off.slice(0,6), clip: clip.slice(0,6), text: document.body.innerText }; }"""
rows=[]; issues=[]; log=[]
def set_js():
    return """([kids, premium, previewDate, nudges]) => { let done = 0;
 for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const raw = localStorage.getItem(k);
  if (!raw || raw.indexOf('activeChildId') < 0) continue; let data; try { data = JSON.parse(raw); } catch (e) { continue; }
  const visit = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.children) && 'activeChildId' in o) {
     o.children = kids.map((c, j) => ({ id: 'qa_child_' + j, displayName: c[0], ageBand: c[1] })); o.activeChildId = 'qa_child_0'; o.viewBand = null;
     o.previewDate = previewDate; o.tasted = []; o.nudges = nudges || { lockedTaps: 0, freeOpens: 0, firstShownDay: null, lastShownDay: null, shownCount: 0 };
     o.subscription = premium ? { plan: 'annual', status: 'active', renewsOrExpiresOn: '2027-12-31' } : { plan: 'free', status: 'free', renewsOrExpiresOn: null }; done++; }
     for (const v of Object.values(o)) visit(v); };
  visit(data); localStorage.setItem(k, JSON.stringify(data)); } return done; }"""
async def audit(page, label, shot=None, full=True):
    await page.wait_for_timeout(900)
    o = await page.evaluate(AUDIT_JS); t = o['text']
    m = sorted(set(DEAD.findall(t)))
    row = {'where': label, 'url': page.url.replace(BASE,''), 'w': o['w'], 'scrollWidth': o['sw'], 'off': o['off'], 'clip': o['clip'], 'dead': m}
    rows.append(row)
    if m: issues.append({'where': label, 'issue': 'text: ' + ', '.join(m)})
    if o['sw'] > o['w'] + 1: issues.append({'where': label, 'issue': 'page overflow %s>%s' % (o['sw'], o['w'])})
    if o['off']: issues.append({'where': label, 'issue': 'text past edge: ' + '; '.join(o['off'])})
    if o['clip']: issues.append({'where': label, 'issue': 'clipped: ' + '; '.join(o['clip'])})
    if shot: await page.screenshot(path=os.path.join(OUT, shot + '.png'), full_page=full)
    return t
def expect(cond, label, msg):
    log.append(('PASS ' if cond else 'FAIL ') + label + ': ' + msg)
    if not cond: issues.append({'where': label, 'issue': 'expectation failed: ' + msg})
async def fresh(page, kids, premium, date, nudges=None):
    await page.evaluate(set_js(), [kids, premium, date, nudges])
    await page.goto(BASE + '/', wait_until='networkidle'); await page.wait_for_timeout(1600)
async def click(page, tid, wait=1300):
    await page.get_by_test_id(tid).first.click(); await page.wait_for_timeout(wait)
async def card_shot(page, tid, name):
    loc = page.get_by_test_id(tid).first
    if await loc.count():
        await loc.scroll_into_view_if_needed(); await page.wait_for_timeout(400)
        await page.screenshot(path=os.path.join(OUT, name + '.png'))
async def has(page, tid):
    return await page.get_by_test_id(tid).count() > 0
async def run(b, vw, vh):
    tag = '%dx%d' % (vw, vh)
    ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2)
    page = await ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e)[:140]))
    await page.goto(BASE + '/', wait_until='networkidle'); await page.wait_for_timeout(3000)
    await click(page, 'welcome-start-now', 2200)
    t = await audit(page, tag + ' first-open trial', 'trial-' + tag)
    expect('Try everything free for 7 days' in t, tag + ' trial', 'heading')
    expect('Sunday Mass for' in t and 'Unlimited children' not in t, tag + ' trial', 'single-child pitch')
    expect('Free always includes today’s prayer, saint, story and game' in t, tag + ' trial', 'honest free line')
    expect('£29.99' in t or '$29.99' in t, tag + ' trial', 'yearly price shown')
    # The trial button must be visible without scrolling on every phone.
    box = await page.get_by_test_id('trial-start').bounding_box()
    expect(box is not None and box['y'] + box['height'] <= vh, tag + ' trial', 'Start trial button above the fold (bottom %s of %s)' % (round(box['y'] + box['height']) if box else None, vh))
    await click(page, 'trial-free', 1500)
    # Build 22: no device Premium preview. Straight after Continue with Free the family is on the free tier (free-only Tomorrow peek is shown).
    t = await audit(page, tag + ' hub straight after Continue with Free')
    expect(await has(page, 'hub-tomorrow') and 'premium preview' not in t.lower(), tag + ' free from day 1', 'free tier straight after Continue with Free, no preview')
    # ---------- Free, one child, every age ----------
    for name, band in [['Mia', '2-4'], ['Ava', '5-7'], ['Sofia', '8-11'], ['Tom', '12-14'], ['Grace', '15-18']]:
        await fresh(page, [[name, band]], False, '2026-12-14')
        if band == '5-7':
            t = await audit(page, tag + ' free hub', 'hub-free-' + tag, False)
            expect(await has(page, 'hub-tomorrow'), tag + ' free hub', 'tomorrow peek shown')
        await click(page, 'hub-kids')
        t = await audit(page, tag + ' free kid-space ' + band, ('kid-space-free-%s-%s' % (band, tag)) if vw != 390 else None)
        expect('free try' in t.lower() if band in ('2-4', '5-7', '8-11', '12-14', '15-18') else True, tag + ' free ' + band, 'extras show Free try')
        extra = {'2-4': 'kids-picture-play', '5-7': 'kids-i-spy', '8-11': 'kids-stations', '12-14': 'kids-big-questions', '15-18': 'kids-lectio'}[band]
        await click(page, extra)
        t1 = await audit(page, tag + ' free try ' + band + ' ' + extra)
        expect(not await has(page, 'kid-ask-panel'), tag + ' ' + band, extra + ' first try opens the real screen')
        await page.go_back(); await page.wait_for_timeout(1200)
        await click(page, extra)
        t2 = await audit(page, tag + ' after try ' + band + ' ' + extra, ('ask-grown-up-%s-%s' % (band, tag)) if band == '12-14' else None)
        expect(await has(page, 'kid-ask-panel'), tag + ' ' + band, extra + ' second visit says Ask a grown-up')
        expect('Try 7 days free' not in t2 and '£' not in t2 and '$' not in t2, tag + ' ' + band, 'no buy button or price on the child screen')
        await page.go_back(); await page.wait_for_timeout(1200)
        await click(page, 'kids-games')
        t = await audit(page, tag + ' free games ' + band, ('games-free-%s-%s' % (band, tag)) if band in ('5-7', '15-18') else None)
        expect('today’s free game' in t.lower(), tag + ' ' + band, 'today’s free game labelled')
        expect('today’s free quiz' in t.lower(), tag + ' ' + band, 'today’s free quiz labelled')
        await page.go_back(); await page.wait_for_timeout(900)
        await click(page, 'kids-prayers')
        t = await audit(page, tag + ' free kids prayers ' + band)
        await page.go_back(); await page.wait_for_timeout(900)
    # ---------- Free parent moments ----------
    await fresh(page, [['Ava', '5-7']], False, '2026-12-19')
    await click(page, 'hub-parents')
    t = await audit(page, tag + ' free parents (Saturday)', 'parents-free-' + tag)
    expect(await has(page, 'parents-week-ahead'), tag + ' parents', 'Plan next week shown on Saturday')
    await click(page, 'parents-week-ahead')
    t = await audit(page, tag + ' week ahead (locked plan)')
    expect('part of premium' in t.lower(), tag + ' week ahead', 'Premium panel for parents')
    # ---------- First-day card and the nudge (one card at a time) ----------
    await fresh(page, [['Ava', '5-7']], False, '2026-12-14', {'lockedTaps': 0, 'freeOpens': 1, 'firstShownDay': None, 'lastShownDay': None, 'shownCount': 0, 'activeDays': 1, 'lastActiveDay': '2026-12-13', 'firstWinShown': False})
    t = await audit(page, tag + ' first-day card', 'hub-first-win-' + tag, True)
    expect(await has(page, 'hub-first-win') and not await has(page, 'hub-nudge'), tag + ' first-day card', 'shown alone')
    await card_shot(page, 'hub-first-win', 'card-first-win-' + tag)
    await fresh(page, [['Ava', '5-7']], False, '2026-12-14', {'lockedTaps': 3, 'freeOpens': 4, 'firstShownDay': None, 'lastShownDay': None, 'shownCount': 0, 'activeDays': 3, 'lastActiveDay': '2026-12-13', 'firstWinShown': True})
    t = await audit(page, tag + ' nudge card', 'hub-nudge-' + tag, True)
    expect(await has(page, 'hub-nudge') and not await has(page, 'hub-first-win'), tag + ' nudge card', 'shown alone')
    await card_shot(page, 'hub-nudge', 'card-nudge-' + tag)
    await fresh(page, [['Ava', '5-7']], False, '2027-02-05')
    t = await audit(page, tag + ' free hub before Lent', 'hub-lent-' + tag, True)
    expect('Lent starts in 5 days' in t, tag + ' hub', 'Lent banner')
    await card_shot(page, 'hub-season', 'card-lent-banner-' + tag)
    await page.goto(BASE + '/paywall', wait_until='networkidle')
    t = await audit(page, tag + ' paywall free', 'paywall-free-' + tag)
    expect('The whole Catholic year for your family' in t and 'every child' not in t.lower().replace('every child in your family, if you have more than one', ''), tag + ' paywall', 'single-child lead')
    expect('£29.99' in t and '£4.99' in t, tag + ' paywall', 'prices unchanged')
    # ---------- Premium ----------
    await fresh(page, [['Ava', '5-7'], ['Tom', '12-14']], True, '2026-12-19')
    t = await audit(page, tag + ' premium hub')
    expect(not await has(page, 'hub-tomorrow'), tag + ' premium hub', 'no tomorrow peek for Premium')
    await click(page, 'hub-parents')
    t = await audit(page, tag + ' premium parents')
    expect(not await has(page, 'parents-week-ahead'), tag + ' premium parents', 'no Plan next week card for Premium')
    await page.goto(BASE + '/kids', wait_until='networkidle'); await page.wait_for_timeout(1200)
    await click(page, 'kid-card-1')
    t = await audit(page, tag + ' premium kid-space 12-14')
    expect('premium' not in t.lower() and 'free try' not in t.lower(), tag + ' premium kid-space', 'nothing locked')
    await click(page, 'kids-big-questions')
    expect(not await has(page, 'kid-ask-panel'), tag + ' premium', 'extra opens')
    await page.goto(BASE + '/paywall', wait_until='networkidle')
    t = await audit(page, tag + ' paywall premium')
    expect('You have Premium. Everything is open.' in t, tag + ' paywall premium', 'banner')
    log.append('%s page errors: %d %s' % (tag, len(errs), errs[:3]))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vw, vh in [(375, 667), (390, 844), (430, 932)]:
            await run(b, vw, vh)
        await b.close()
    json.dump({'rows': rows, 'issues': issues, 'log': log}, open(os.path.join(OUT, 'walk.json'), 'w'), indent=1, ensure_ascii=False)
    print('\n'.join(log)); print('screens checked:', len(rows)); print('issues:', len(issues))
    for i in issues[:60]: print(' -', i['where'], '|', i['issue'][:200])
asyncio.run(main())
