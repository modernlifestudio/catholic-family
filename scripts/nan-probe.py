import asyncio,re,sys
sys.argv=['x','none']
src=open('/workspace/cf-build17-content/scripts/qa-v21.py').read().replace('asyncio.run(main())','')
ns={'__file__':'/workspace/cf-build17-content/scripts/qa-v21.py'}; exec(compile(src,'q','exec'),ns)
from playwright.async_api import async_playwright
B=ns['BASE']
PAT=re.compile(r'.{0,40}(nan|undefined|infinity|\[object).{0,40}',re.I|re.S)
async def scan(pg,label):
    t=await pg.inner_text('body'); hits=[m.group(0).replace('\n',' | ') for m in PAT.finditer(t)]
    real=[h for h in hits if re.search(r'\bNaN\b|undefined|Infinity|\[object',h)]
    print(label,'substring-hits',len(hits),'REAL',len(real)); [print('   ',repr(h)) for h in hits[:6]]
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    # first launch + fresh profile (no children), then each band
    ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page()
    await pg.goto(B+'/',wait_until='networkidle'); await pg.wait_for_timeout(2500); await scan(pg,'first-launch /')
    await pg.get_by_test_id('welcome-start-now').click(); await pg.wait_for_timeout(2000); await scan(pg,'trial')
    await pg.get_by_test_id('trial-free').click(); await pg.wait_for_timeout(1500)
    for path in ['/library/stories','/(tabs)/games','/games','/kid-space','/kids']:
        await pg.goto(B+path,wait_until='networkidle'); await pg.wait_for_timeout(1200); await scan(pg,'fresh '+path)
    for prem in (False,True):
      await pg.evaluate(ns['SET_JS'],[ns['KIDS'],prem])
      for i,(n,band) in enumerate(ns['KIDS']):
        await pg.goto(B+'/kids',wait_until='networkidle'); await pg.wait_for_timeout(800)
        await pg.get_by_test_id('kid-card-%d'%i).click(); await pg.wait_for_timeout(900)
        if '/paywall' in pg.url: continue
        for path in ['/library/stories','/(tabs)/games','/games']:
            await pg.goto(B+path,wait_until='networkidle'); await pg.wait_for_timeout(1200); await scan(pg,'%s %s %s'%('prem' if prem else 'free',band,path))
    await b.close()
asyncio.run(m())
