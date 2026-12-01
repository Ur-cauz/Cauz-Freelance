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
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext(); const errors=[]; let feedMode='healthy',writes=0;
 await context.route('https://api.github.com/**',route=> feedMode==='unavailable'?route.fulfill({status:503,body:'{}'}):route.fulfill({json:{schema_version:2,generated_at:Date.now()/1000-(feedMode==='stale'?3600:0),summary:{running:1,containers_total:1},containers:[{name:'Media server',state:'running',health:'healthy'}]}}));
 await context.route('**/api/contact',route=>{writes++;return route.abort();});
 const page=await context.newPage(); page.on('pageerror',e=>errors.push(e.message));
 fs.mkdirSync(out,{recursive:true});
 for(const theme of ['dark','light'])for(const width of [1440,768,390,320])for(const route of ['/','/lab','/lab/build']) {
   await page.setViewportSize({width,height:1000}); await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
   const res=await page.goto(base+route,{waitUntil:'networkidle'}); assert.equal(res.status(),200,route);
   assert.equal(await page.locator('h1').count(),1);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${route} overflow ${width}`);
   // Scroll to load native lazy images, then return for screenshots.
   await page.locator('footer').scrollIntoViewIfNeeded(); await page.evaluate(()=>scrollTo(0,0));
   await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
   assert.equal(await page.locator('img:not([alt])').count(),0);
   const fragments=await page.locator('a[href^="#"]').evaluateAll(els=>els.map(el=>el.getAttribute('href').slice(1)).filter(Boolean));
   for(const id of fragments) assert(await page.evaluate(id=>!!document.getElementById(id),id),`${route} #${id}`);
   if(route.startsWith('/lab')) {assert(res.headers()['content-security-policy'].includes("script-src 'self';"));assert(!res.headers()['content-security-policy'].includes('unsafe-inline'));}
   await page.screenshot({path:`${out}/after-${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${theme}-${width}.png`,fullPage:true});
 }
 for(const route of ['/','/lab']) {
   await page.setViewportSize({width:390,height:844}); await page.goto(base+route);
   const toggle=page.getByRole('button',{name:'Open navigation',exact:true});
   await toggle.click(); assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   await page.getByRole('button',{name:'Close navigation',exact:true}).click(); assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   await toggle.click(); await page.keyboard.press('Escape'); assert.equal(await toggle.getAttribute('aria-expanded'),'false');
 }
 await page.emulateMedia({colorScheme:'dark'});
 await page.goto(base+'/lab/build');
 await page.getByRole('button',{name:'Light theme'}).click();
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to content');
 assert.notEqual(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'none');
 await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
 await page.goto(base+'/?topic=hosting&source=lab#contact');
 await page.waitForFunction(()=>document.querySelector('select[name="service"]').value==='Hosting on C-LAB');
 await page.getByRole('button',{name:/send/i}).click();
 assert.equal(writes,0); assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('name')),'name');
 for(const mode of ['stale','unavailable']) {feedMode=mode;await page.goto(base+'/lab',{waitUntil:'networkidle'});assert(await page.locator('#banner').isVisible());}
 const links=new Set();
 for(const route of ['/','/lab','/lab/build']) {await page.goto(base+route);for(const href of await page.locator('a[href^="/"]').evaluateAll(els=>els.map(el=>el.getAttribute('href').split('#')[0])))links.add(href);}
 for(const href of links){const res=await context.request.get(base+href);assert.equal(res.status(),200,href);}
 const sitemap=await (await context.request.get(base+'/sitemap.xml')).text();assert(sitemap.includes('/lab/build'));
 assert.equal(writes,0);assert.deepEqual(errors,[]);
 const nojs=await browser.newContext({javaScriptEnabled:false});const staticPage=await nojs.newPage();await staticPage.goto(base+'/lab/build');assert(await staticPage.getByRole('heading',{name:'Phone status display'}).isVisible());assert(!(await staticPage.locator('#build-theme').isVisible()));
 await browser.close();console.log('PASS: 24 route/theme/viewport checks, images, anchors, internal routes, strict CSP, theme persistence, keyboard focus, hosting preselection, form validation, stale/unavailable feed and no-JS walkthrough. No messages sent.');
})().catch(e=>{console.error(e);process.exit(1)});
