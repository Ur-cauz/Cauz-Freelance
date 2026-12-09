/* Production-build SEO contracts. Never submits the contact form. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:3211';
const canonical='https://www.cauzlab.in';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 const titles=new Set(),descriptions=new Set();
 for(const route of ['/','/lab','/lab/build']) {
   const response=await page.goto(base+route);assert.equal(response.status(),200,route);
   const html=await response.text();assert(!html.includes('https://cauz.is-a.dev'),route+' old domain');
   assert.equal(await page.locator('link[rel="canonical"]').count(),1);
   assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute('href')).href,canonical+route);
   assert.equal(new URL(await page.locator('meta[property="og:url"]').getAttribute('content')).href,canonical+route);
   const title=await page.title();assert(/Cauz/.test(title));assert(!titles.has(title));titles.add(title);
   const description=await page.locator('meta[name="description"]').getAttribute('content');assert(description.length>50);assert(!descriptions.has(description));descriptions.add(description);
   assert(!/noindex/i.test(await page.locator('meta[name="robots"]').getAttribute('content')));
   assert.equal(await page.locator('h1').count(),1);
   const image=await page.locator('meta[property="og:image"]').getAttribute('content');assert(image.startsWith(canonical+'/'));assert.equal((await context.request.get(base+new URL(image).pathname)).status(),200);
   if(route==='/') {
     const data=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
     const site=data['@graph'].find(x=>x['@type']==='WebSite');assert.equal(site.name,'Cauzlab');assert(site.alternateName.includes('Cauz'));assert.equal(site.url,canonical+'/');
     const person=data['@graph'].find(x=>x['@type']==='Person');assert.equal(person.name,'Cauz');assert.deepEqual(person.sameAs,['https://github.com/Ur-cauz']);
   } else {
     assert(response.headers()['content-security-policy'].includes("script-src 'self';"));
     const items=page.locator('[itemtype="https://schema.org/ListItem"]');assert.equal(await items.count(),route==='/lab'?2:3);
     for(let i=0;i<await items.count();i++)assert.equal(await items.nth(i).locator('[itemprop="position"]').getAttribute('content'),String(i+1));
   }
 }
 const robots=await (await context.request.get(base+'/robots.txt')).text();assert(robots.includes('Sitemap: '+canonical+'/sitemap.xml'));assert(robots.includes('Disallow: /api/'));assert(!robots.includes('cauz.is-a.dev'));
 const sitemap=await (await context.request.get(base+'/sitemap.xml')).text();const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);assert.deepEqual(urls,[canonical,canonical+'/lab',canonical+'/lab/build']);
 for(const route of ['/','/lab','/lab/build','/lab?from=old']){
   const response=await context.request.get(base+route,{headers:{host:'cauz.is-a.dev'},maxRedirects:0});assert.equal(response.status(),308);assert.equal(new URL(response.headers().location).href,canonical+route);
 }
 for(const [source,dest]of [['/lab/index.html','/lab'],['/lab/build.html','/lab/build']]){const response=await context.request.get(base+source,{maxRedirects:0});assert.equal(response.status(),308);assert.equal(new URL(response.headers().location,base).pathname,dest);}
 // An unrelated hostname must not be caught by the old-domain redirect regex.
 const unrelated=await context.request.get(base+'/',{headers:{host:'cauzXis-aXdev'},maxRedirects:0});assert.equal(unrelated.status(),200);
 await browser.close();console.log('PASS: all 3 canonical pages without JS, unique branded metadata, image URLs, structured identity, breadcrumb positions, strict lab CSP, robots, sitemap, 4 old-domain redirects including query preservation, 2 static alias redirects and hostname matching.');
})().catch(e=>{console.error(e);process.exit(1)});
