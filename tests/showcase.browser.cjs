/* Run against `npm run start -- --hostname 127.0.0.1 --port 3210`.
 * NODE_PATH=/path/to/node_modules node tests/showcase.browser.cjs
 * Public feed is synthetic. Contact submission is never sent.
 */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:3210';
const out=process.env.SCREENSHOT_DIR||'/tmp/cauz-showcase-review';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{})});
 const context=await browser.newContext(); const errors=[]; let feedMode='healthy',writes=0;
 await context.route('https://api.github.com/**',route=> feedMode==='unavailable'?route.fulfill({status:503,body:'{}'}):feedMode==='empty'?route.fulfill({json:{schema_version:2,generated_at:Date.now()/1000,host:{status:'online'},summary:{running:0,containers_total:0},containers:[]}}):route.fulfill({json:{schema_version:2,generated_at:Date.now()/1000-(feedMode==='stale'?3600:feedMode==='aging'?600:0),host:{status:'online'},summary:feedMode==='down'?{running:19,containers_total:21,stopped:2}:{running:21,containers_total:21},backup:{status:'success',last_success_at:1,last_success_age_seconds:60},containers:Array.from({length:21},(_,i)=>({name:'Media server '+i,status:feedMode==='down'&&i<2?'exited':'running',state:feedMode==='down'&&i<2?'exited':'running',health:'none'}))}}));
 await context.route('**/api/contact',route=>{writes++;return route.abort();});
 const page=await context.newPage(); page.on('pageerror',e=>errors.push(e.message));
 fs.mkdirSync(out,{recursive:true});
 for(const theme of ['dark'])for(const width of [1440,1024,768,390,320])for(const route of ['/','/lab','/lab/build']) {
   await page.setViewportSize({width,height:1000}); await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
   const res=await page.goto(base+route,{waitUntil:'networkidle'}); assert.equal(res.status(),200,route);
   assert.equal(await page.locator('h1').count(),1);
   // Every width keeps a way to navigate: top tabs on wide screens, the floating tab bar otherwise.
   assert((await page.locator('.lg-tabs a:visible, .lg-tabbar a:visible').count())>=4,`${route} nav missing at ${width}`);
   if(width===1024&&route==='/lab') assert(await page.evaluate(()=>[...document.querySelectorAll('.lg-tabs a,.lg-brand')].every(a=>a.getBoundingClientRect().height<=60)),'top bar wraps at 1024');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${route} overflow ${width}`);
   // Scroll to load native lazy images, then return for screenshots.
   await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=innerHeight/2){scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}scrollTo(0,0);});
   await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
   assert.equal(await page.locator('img:not([alt])').count(),0);
   const fragments=await page.locator('a[href^="#"]').evaluateAll(els=>els.map(el=>el.getAttribute('href').slice(1)).filter(Boolean));
   for(const id of fragments) assert(await page.evaluate(id=>!!document.getElementById(id),id),`${route} #${id}`);
   if(route.startsWith('/lab')) {assert(res.headers()['content-security-policy'].includes("script-src 'self';"));assert(!res.headers()['content-security-policy'].includes('unsafe-inline'));}
   await page.screenshot({path:`${out}/after-${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${theme}-${width}.png`,fullPage:true});
 }
 for(const route of ['/','/lab']) {
   // Lagoon chrome: tabs on desktop, a floating tab bar on phones. Only one of the two is visible.
   await page.setViewportSize({width:390,height:844}); await page.goto(base+route);
   assert(await page.locator('.lg-tabbar').isVisible()); assert(!(await page.locator('.lg-tabs').isVisible()));
   for(const a of await page.locator('.lg-tabbar a').all()) assert((await a.boundingBox()).height>=44,'tab bar target');
   await page.setViewportSize({width:1440,height:900}); assert(await page.locator('.lg-tabs').isVisible()); assert(!(await page.locator('.lg-tabbar').isVisible()));
   assert.equal(await page.locator('.lg-tabs a[aria-current="page"]').count(),1);
 }
 // Dark only: no theme toggle, no light colour scheme.
 for(const route of ['/','/lab','/lab/build']) {await page.goto(base+route); assert.equal(await page.locator('#theme-btn,#build-theme').count(),0); assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark');}
 await page.goto(base+'/lab/build');
 await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to content');
 assert.notEqual(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'none');
 await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
 await page.goto(base+'/?topic=hosting&source=lab#contact');
 await page.waitForFunction(()=>document.querySelector('select[name="service"]').value==='Hosting on C-LAB');
 await page.getByRole('button',{name:/send/i}).click();
 assert.equal(writes,0); assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('name')),'name');
 // Honest status: healthy feed says running; a feed with stopped services must never say so.
 feedMode='healthy';await page.goto(base+'/lab',{waitUntil:'networkidle'});await page.waitForFunction(()=>/running/.test(document.getElementById('verdict').textContent));
 assert.match(await page.locator('#pulse').textContent(),/Online/);
 feedMode='down';await page.goto(base+'/lab',{waitUntil:'networkidle'});await page.waitForFunction(()=>/stopped/.test(document.getElementById('verdict').textContent));
 assert.equal(await page.locator('#verdict').textContent(),'2 services stopped · 19 of 21 running.');assert.equal(await page.locator('#pills .lg-pill:first-child.ok').count(),0);assert.match(await page.locator('#pulse').textContent(),/Degraded/);assert.equal(await page.locator('#pulse.ok').count(),0);
 for(const mode of ['aging','stale','unavailable']) {feedMode=mode;await page.goto(base+'/lab',{waitUntil:'networkidle'});assert(await page.locator('#banner').isVisible());
   if(mode!=='unavailable'){await page.waitForFunction(()=>document.querySelector('#verdict em'));assert.notEqual(await page.locator('#verdict').getAttribute('data-tone'),'ok');if(mode==='aging')assert.match(await page.locator('#verdict').textContent(),/Last report/);assert.equal(await page.locator('#pills .lg-pill.ok,.lg-svc .lg-state.ok,.lg-stat[data-tone=ok],.gauge[data-tone=ok]').count(),0,'stale data coloured healthy');assert.match(await page.locator('#strip').textContent(),/Last known/);}
 }
 // Unusable snapshots (empty, contradictory) read as unavailable, never as healthy.
 feedMode='empty';await page.goto(base+'/lab',{waitUntil:'networkidle'});assert.match(await page.locator('#verdict').textContent(),/unavailable/i);assert.doesNotMatch(await page.locator('#verdict').textContent(),/running/);
 const links=new Set();
 for(const route of ['/','/lab','/lab/build']) {await page.goto(base+route);for(const href of await page.locator('a[href^="/"]').evaluateAll(els=>els.map(el=>el.getAttribute('href').split('#')[0])))links.add(href);}
 for(const href of links){const res=await context.request.get(base+href);assert.equal(res.status(),200,href);}
 const sitemap=await (await context.request.get(base+'/sitemap.xml')).text();assert(sitemap.includes('/lab/build'));
 assert.equal(writes,0);assert.deepEqual(errors,[]);
 const nojs=await browser.newContext({javaScriptEnabled:false});const staticPage=await nojs.newPage();await staticPage.goto(base+'/lab/build');assert(await staticPage.getByRole('heading',{name:'Phone status display'}).isVisible());
 await browser.close();console.log('PASS: 15 route/viewport checks (1440, 1024, 768, 390, 320), images, anchors, internal routes, strict CSP, tab/tab-bar chrome, dark-only, keyboard focus, hosting preselection, form validation, stale/unavailable feed and no-JS walkthrough. No messages sent.');
})().catch(e=>{console.error(e);process.exit(1)});
