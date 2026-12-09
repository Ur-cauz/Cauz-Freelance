const {chromium}=require('playwright');
const {randomBytes,createCipheriv}=require('node:crypto');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const base=process.env.PREVIEW_URL||'http://127.0.0.1:3212';
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{})});const context=await browser.newContext();const page=await context.newPage();
 const key=Buffer.alloc(32,7),id='a'.repeat(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
 const data={name:'Fixture client service',at:Date.now()/1000,state:'running',cpu:2,ram:12345678,up:100,down:0,planned:0,restarts:0,peak:12345678,days:[]};
 const encrypted=Buffer.concat([iv,cipher.update(JSON.stringify(data)),cipher.final(),cipher.getAuthTag()]).toString('base64');
 const urls=[],errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{urls.push(r.url());assert(!r.url().includes(key.toString('hex')));});
 await context.route('https://api.github.com/**',r=>{assert.equal(r.request().headers().referer,undefined);return r.fulfill({json:{content:Buffer.from(JSON.stringify({[id]:encrypted})).toString('base64')}});});
 await context.route('https://raw.githubusercontent.com/**',r=>r.abort());
 try{
  const response=await page.goto(base+'/client-status');assert.equal(response.status(),200);const headers=response.headers();
  assert(headers['x-robots-tag'].includes('noindex'));assert.equal(headers['referrer-policy'],'no-referrer');assert(!headers['content-security-policy'].includes('unsafe-inline'));assert(headers['content-security-policy'].includes('raw.githubusercontent.com'));
  assert((await page.locator('#notice').innerText()).includes('full service link'));
  await page.goto(base+'/client-status/#'+id+'.'+key.toString('hex'));await page.waitForFunction(()=>document.querySelector('#title').textContent==='Fixture client service');
  assert(page.url().includes('#'+id+'.'+key.toString('hex')));assert((await page.locator('#content').innerText()).includes('running'));
  fs.mkdirSync('/tmp/clab-client-status-review',{recursive:true});await page.screenshot({path:'/tmp/clab-client-status-review/desktop.png'});
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'/tmp/clab-client-status-review/mobile.png'});
  await page.goto(base+'/client-status#'+id+'.'+'b'.repeat(64));await page.reload();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Status unavailable'));
  const robots=await context.request.get(base+'/robots.txt');assert((await robots.text()).includes('Disallow: /client-status'));
  const sitemap=await context.request.get(base+'/sitemap.xml');assert(!(await sitemap.text()).includes('client-status'));
  const home=await context.request.get(base+'/');assert.equal(home.status(),200);assert(home.headers()['content-security-policy'].includes('unsafe-inline'));
  assert.deepEqual(errors,[]);console.log('PASS: viewer route/assets/CSP/noindex, fragment preservation, fixture decryption, wrong-key refusal, no key/referrer leakage, desktop/mobile, existing homepage policy.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
